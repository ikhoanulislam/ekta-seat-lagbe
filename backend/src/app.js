import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {models,rules,Admin,Session,Audit,objectId} from './models.js';
import {newToken,tokenDigest,readBearer,validPassword,sessionValid} from './security.js';
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const fail=(status,message)=>Object.assign(Error(message),{status});
const password=z.string().min(1).refine(v=>Buffer.byteLength(v)<=72,'Password exceeds 72 bytes');
const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());
const loginRule=z.object({email,password}).strict();
const changeRule=z.object({current:password,newPassword:z.string().refine(validPassword,'Use 12 or more characters, at most 72 UTF-8 bytes')}).strict();
// Audit entries intentionally exclude payloads, credentials and personal data.
async function audit(actor,action,resource,recordId,outcome='success'){
 try{await Audit.create({actor,action,resource,recordId,outcome});}catch(e){console.error('AUDIT_WRITE_FAILED',action,e.name);}
}
export async function createApp(config){
 const app=express();app.disable('x-powered-by');if(config.trustProxy)app.set('trust proxy',1);
 app.use(helmet());
 app.use(cors({origin:(origin,cb)=>cb(null,!origin||config.origins.includes(origin)),methods:['GET','POST','PUT','DELETE','OPTIONS'],allowedHeaders:['Authorization','Content-Type']}));
 app.use('/api',(req,res,next)=>{if(req.headers.origin&&!config.origins.includes(req.headers.origin))return next(fail(403,'Origin not allowed'));next();});
 app.use(express.json({limit:'128kb'}));
 app.use('/api',rateLimit({windowMs:60000,limit:600,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many requests; retry shortly'}}));
 app.use(['/api/auth','/api/admin'],(req,res,next)=>{res.set('Cache-Control','no-store');next();});
 const dummyHash=await bcrypt.hash(newToken(),12);
 const auth=wrap(async(req,res,next)=>{
  const token=readBearer(req.headers.authorization);if(!token)throw fail(401,'Please sign in');
  const session=await Session.findOne({digest:tokenDigest(token),expiresAt:{$gt:new Date()}}).lean();
  if(!session)throw fail(401,'Session expired');
  const admin=await Admin.findById(session.adminId).lean();if(!sessionValid(session,admin))throw fail(401,'Session expired');
  req.admin=admin;req.session=session;next();
 });
 app.get('/api/health',(req,res)=>{const ok=mongoose.connection.readyState===1;res.status(ok?200:503).json({ok});});
 app.post('/api/auth/login',rateLimit({windowMs:900000,limit:10,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many sign-in attempts; retry in 15 minutes'}}),wrap(async(req,res)=>{
  const data=loginRule.parse(req.body);const a=await Admin.findOne({email:data.email}).select('+passwordHash');
  const matched=await bcrypt.compare(data.password,a?.passwordHash||dummyHash);
  if(!a||a.disabled||!matched){await audit(a?._id,'login','admin',undefined,'denied');throw fail(401,'Invalid credentials');}
  const token=newToken();await Session.create({digest:tokenDigest(token),adminId:a._id,version:a.version,expiresAt:new Date(Date.now()+3600000)});
  await audit(a._id,'login','admin',String(a._id));res.json({token,expiresIn:3600});
 }));
 app.get('/api/auth/me',auth,(req,res)=>res.json({email:req.admin.email}));
 app.post('/api/auth/logout',auth,wrap(async(req,res)=>{await Session.deleteOne({_id:req.session._id});await audit(req.admin._id,'logout','admin');res.json({ok:true});}));
 app.post('/api/auth/password',auth,wrap(async(req,res)=>{
  const data=changeRule.parse(req.body);const a=await Admin.findById(req.admin._id).select('+passwordHash');
  if(!a||!await bcrypt.compare(data.current,a.passwordHash))throw fail(400,'Incorrect current password');
  const changed=await Admin.updateOne({_id:a._id,version:req.admin.version},{$set:{passwordHash:await bcrypt.hash(data.newPassword,12)},$inc:{version:1}});
  if(!changed.modifiedCount)throw fail(409,'Password already changed; sign in again');
  await Session.deleteMany({adminId:a._id,version:req.admin.version});await audit(a._id,'password_change','admin');res.json({ok:true});
 }));
 app.get('/api/public',wrap(async(req,res)=>{
  const [batches,notices,resources,settings]=await Promise.all([models.batches.find({status:{$in:['open','closed']}}).sort({createdAt:1}).lean(),models.notices.find({published:true}).sort({createdAt:-1}).lean(),models.resources.find({published:true}).sort({createdAt:1}).lean(),models.settings.findOne({key:'site'}).lean()]);
  res.set('Cache-Control','no-cache').json({batches,notices,resources,settings});
 }));
 app.use('/api/admin',auth);
 app.get('/api/admin/dashboard',wrap(async(req,res)=>{const [students,batches,pending,totals]=await Promise.all([models.students.countDocuments(),models.batches.countDocuments({status:'open'}),models.payments.countDocuments({status:'pending'}),models.payments.aggregate([{$match:{status:'verified'}},{$group:{_id:null,total:{$sum:'$amount'}}}])]);res.json({students,batches,pending,revenue:totals[0]?.total||0});}));
 app.get('/api/admin/audit',wrap(async(req,res)=>{const limit=z.coerce.number().int().min(1).max(200).default(50).parse(req.query.limit);res.json(await Audit.find().sort({createdAt:-1}).limit(limit).lean());}));
 const checkRefs=async(key,data)=>{if(['students','payments'].includes(key)&&!await models.batches.exists({_id:data.batchId}))throw fail(400,'Batch not found');if(key==='payments'&&!await models.students.exists({_id:data.studentId,batchId:data.batchId}))throw fail(400,'Student is not assigned to this batch');};
 for(const [key,Model] of Object.entries(models)){
  const base='/api/admin/'+key;
  app.get(base,wrap(async(req,res)=>res.json(await Model.find().sort({createdAt:-1}).limit(1000).lean())));
  if(key==='settings'){app.put(base,wrap(async(req,res)=>{const result=await Model.findOneAndUpdate({key:'site'},{$set:rules.settings.parse(req.body)},{upsert:true,new:true,runValidators:true});await audit(req.admin._id,'update',key,String(result._id));res.json(result);}));continue;}
  app.post(base,wrap(async(req,res)=>{const data=rules[key].parse(req.body);await checkRefs(key,data);const result=await Model.create(data);await audit(req.admin._id,'create',key,String(result._id));res.status(201).json(result);}));
  app.put(base+'/:id',wrap(async(req,res)=>{const id=objectId.parse(req.params.id),data=rules[key].parse(req.body);await checkRefs(key,data);if(key==='students'&&await models.payments.exists({studentId:id,batchId:{$ne:data.batchId}}))throw fail(409,'Student has payments in another batch');if(key==='payments'&&await Model.exists({_id:id,status:'verified'}))throw fail(409,'Verified payments are locked; use audited correction workflow in a later phase');const filter=key==='payments'?{_id:id,status:{$ne:'verified'}}:{_id:id};const result=await Model.findOneAndUpdate(filter,{$set:data},{new:true,runValidators:true});if(!result)throw fail(await Model.exists({_id:id})?409:404,'Record unavailable or locked');await audit(req.admin._id,'update',key,id);res.json(result);}));
  app.delete(base+'/:id',wrap(async(req,res)=>{const id=objectId.parse(req.params.id);if(key==='batches'&&(await models.students.exists({batchId:id})||await models.payments.exists({batchId:id})))throw fail(409,'Batch has linked records');if(key==='students'&&await models.payments.exists({studentId:id}))throw fail(409,'Student has payment records');const filter=key==='payments'?{_id:id,status:{$ne:'verified'}}:{_id:id};if(!await Model.findOneAndDelete(filter))throw fail(await Model.exists({_id:id})?409:404,'Record unavailable or locked');await audit(req.admin._id,'delete',key,id);res.json({ok:true});}));
 }
 app.use((req,res)=>res.status(404).json({error:'Not found'}));
 app.use((err,req,res,next)=>{const status=err instanceof z.ZodError||err.name==='CastError'||err.name==='ValidationError'?400:err.code===11000?409:err.status===413?413:err.type==='entity.parse.failed'?400:err.status>=400&&err.status<500?err.status:500;if(status===500)console.error('API_ERROR',err.name);res.status(status).json({error:status===500?'Server error':err instanceof z.ZodError?err.issues.map(i=>i.path.join('.')+': '+i.message).join('; '):err.code===11000?'Duplicate record':err.type==='entity.parse.failed'?'Invalid JSON':err.message});});
 return app;
}
