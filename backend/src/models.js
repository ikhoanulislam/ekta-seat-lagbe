import mongoose from 'mongoose';
import {z} from 'zod';
export const objectId=z.string().regex(/^[a-f\d]{24}$/i);
const s=z.string().trim().min(1).max(300), long=z.string().trim().min(1).max(5000), money=z.number().int().min(0).max(10000000), url=z.string().max(2000).refine(v=>/^https:\/\//i.test(v)&&URL.canParse(v),'HTTPS URL required').refine(v=>{if(!URL.canParse(v))return false;const u=new URL(v);return !(['t.me','telegram.me','www.t.me','www.telegram.me'].includes(u.hostname.toLowerCase())&&/^\/(?:\+|joinchat(?:\/|$)|c(?:\/|$))/i.test(u.pathname));},'Private Telegram links are not permitted'), asset=z.union([url,z.string().regex(/^\/images\/[a-zA-Z0-9._-]+$/)]), optionalUrl=z.union([url,z.literal('')]), id=z.string().regex(/^[a-f\d]{24}$/i);
export const rules={
 batches:z.object({name:s,regularPrice:money,offerPrice:money,status:z.enum(['open','closed','draft']),image:asset,features:z.array(s).min(1).max(30),examCount:s,chapterCount:s,support:s,bonus:s}).strict().refine(x=>x.offerPrice<=x.regularPrice,'Offer cannot exceed regular price'),
 students:z.object({name:s,phone:z.string().regex(/^\+?\d{10,15}$/),telegram:z.string().max(100),batchId:id,status:z.enum(['pending','enrolled','cancelled'])}).strict(),
 payments:z.object({studentId:id,batchId:id,method:z.enum(['bKash','Nagad']),transactionId:z.string().trim().min(3).max(100).regex(/^[A-Za-z0-9-]+$/).transform(v=>v.toUpperCase()),amount:money,status:z.enum(['pending','verified','rejected'])}).strict(),
 notices:z.object({title:s,body:long,published:z.boolean()}).strict(),
 resources:z.object({title:s,kind:z.enum(['routine','demo','portal','results','pdf','other']),url:url,published:z.boolean()}).strict(),
 media:z.object({title:s,url:asset}).strict(),
 settings:z.object({heroTitle:s,heroDescription:long,heroImage:asset,logo:asset,communityImage:asset,facebook:url,youtube:url,telegram:url,whatsapp:z.string().regex(/^\d{10,15}$/),email:z.string().email(),faq:z.array(z.object({question:s,answer:long})).max(30)}).strict()
};
const O=mongoose.Schema.Types.ObjectId;
const fields={batches:{name:String,regularPrice:Number,offerPrice:Number,status:String,image:String,features:[String],examCount:String,chapterCount:String,support:String,bonus:String},students:{name:String,phone:String,telegram:String,batchId:O,status:String},payments:{studentId:O,batchId:O,method:String,transactionId:String,amount:Number,status:String},notices:{title:String,body:String,published:Boolean},resources:{title:String,kind:String,url:String,published:Boolean},media:{title:String,url:String},settings:{heroTitle:String,heroDescription:String,heroImage:String,logo:String,communityImage:String,facebook:String,youtube:String,telegram:String,whatsapp:String,email:String,faq:[{_id:false,question:String,answer:String}],key:{type:String,unique:true,default:'site'}}};
export const models=Object.fromEntries(Object.entries(fields).map(([key,shape])=>{const schema=new mongoose.Schema(shape,{timestamps:true,strict:'throw'});if(key==='students')schema.index({batchId:1,status:1});if(key==='payments')schema.index({studentId:1,batchId:1});if(key==='payments')schema.index({method:1,transactionId:1},{unique:true});return [key,mongoose.model(key,schema)];}));
export const Admin=mongoose.model('Admin',new mongoose.Schema({email:{type:String,unique:true,required:true},passwordHash:{type:String,required:true,select:false},version:{type:Number,default:0},disabled:{type:Boolean,default:false}},{timestamps:true}));

// Credentials remain compatible with the previous bcrypt-based admin records.
export const Session=mongoose.model('AdminSession',new mongoose.Schema({
 digest:{type:String,required:true,unique:true,select:false},
 adminId:{type:O,required:true,index:true,ref:'Admin'},
 version:{type:Number,required:true},
 expiresAt:{type:Date,required:true,index:{expireAfterSeconds:0}}
},{timestamps:true,strict:'throw'}));
export const Audit=mongoose.model('AuditLog',new mongoose.Schema({
 actor:{type:O,ref:'Admin',index:true},action:{type:String,required:true,maxlength:120},
 resource:{type:String,maxlength:80},recordId:{type:String,maxlength:80},
 outcome:{type:String,enum:['success','denied'],required:true}
},{timestamps:true,strict:'throw'}));
