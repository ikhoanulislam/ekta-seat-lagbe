import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
// Deliberately skip until an explicit test server URI is configured. Never use production data.
test('isolated MongoDB integration: auth, validation, access, audit, payment constraints', {skip:!process.env.TEST_MONGODB_URI},async()=>{
 const [{default:mongoose},{default:bcrypt},{Admin,models,Session,Audit},{createApp}]=await Promise.all([import('mongoose'),import('bcryptjs'),import('../src/models.js'),import('../src/create-app.js')]);
 const dbName='esl_test_'+randomBytes(8).toString('hex');let server;
 try{
 await mongoose.connect(process.env.TEST_MONGODB_URI,{dbName,serverSelectionTimeoutMS:10000});
 await Promise.all([Admin,Session,Audit,...Object.values(models)].map(m=>m.init()));
 const password='Integration-test-password-123',next='Integration-next-password-123';
 await Admin.create({email:'admin@example.test',passwordHash:await bcrypt.hash(password,12)});
 const app=await createApp({origins:['http://localhost:5173'],trustProxy:false});
 server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const base='http://127.0.0.1:'+server.address().port+'/api';
 async function req(path,status,{method='GET',token,body,origin}={}){const r=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...(origin?{Origin:origin}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));return data;}
 await req('/health',200);await req('/admin/students',401);await req('/public',403,{origin:'https://evil.example'});
 await req('/auth/login',401,{method:'POST',body:{email:'admin@example.test',password:'wrong'}});
 await req('/auth/login',400,{method:'POST',body:{email:'admin@example.test',password:'ক'.repeat(25)}});
 const login=()=>req('/auth/login',200,{method:'POST',body:{email:'admin@example.test',password}});
 const {token}=await login();const second=(await login()).token;
 assert.equal((await req('/auth/me',200,{token})).email,'admin@example.test');
 const batch={name:'Test batch',regularPrice:399,offerPrice:199,status:'draft',image:'/images/test.jpg',features:['Tests'],examCount:'57',chapterCount:'40',support:'24h',bonus:'None'};
 await req('/admin/batches',400,{method:'POST',token,body:{...batch,offerPrice:500}});
 await req('/admin/batches',400,{method:'POST',token,body:{...batch,extra:true}});
 const b=await req('/admin/batches',201,{method:'POST',token,body:batch});
 assert.equal((await req('/public',200)).batches.length,0);
 await req('/admin/batches/'+b._id,200,{method:'PUT',token,body:{...batch,status:'open'}});
 assert.equal((await req('/public',200)).batches.length,1);
 await req('/admin/resources',400,{method:'POST',token,body:{title:'private',kind:'other',url:'https://t.me/+secret',published:true}});
 await req('/admin/students',400,{method:'POST',token,body:{name:'Student',phone:'01900000000',telegram:'',batchId:'000000000000000000000000',status:'pending'}});
 const s=await req('/admin/students',201,{method:'POST',token,body:{name:'Student',phone:'01900000000',telegram:'',batchId:b._id,status:'pending'}});
 const p={studentId:s._id,batchId:b._id,method:'bKash',transactionId:'test-123',amount:199,status:'verified'};
 const payment=await req('/admin/payments',201,{method:'POST',token,body:p});
 await req('/admin/payments',409,{method:'POST',token,body:{...p,transactionId:'TEST-123'}});
 await req('/admin/payments/'+payment._id,409,{method:'PUT',token,body:{...p,amount:1}});
 await req('/admin/payments/'+payment._id,409,{method:'DELETE',token});
 await req('/admin/batches/'+b._id,409,{method:'DELETE',token});
 assert.equal((await req('/admin/dashboard',200,{token})).revenue,199);
 assert.ok((await req('/admin/audit',200,{token})).some(a=>a.action==='create'&&a.resource==='payments'));
 await req('/auth/logout',200,{method:'POST',token});await req('/auth/me',401,{token});
 const third=(await login()).token;
 await req('/auth/password',200,{method:'POST',token:second,body:{current:password,newPassword:next}});
 await req('/auth/me',401,{token:second});await req('/auth/me',401,{token:third});
 const changed=await req('/auth/login',200,{method:'POST',body:{email:'admin@example.test',password:next}});await req('/auth/me',200,{token:changed.token});
 }finally{if(server)await new Promise(r=>server.close(r));if(mongoose.connection.readyState===1){try{await mongoose.connection.dropDatabase();}finally{await mongoose.disconnect();}}}
});
