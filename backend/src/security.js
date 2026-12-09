import {randomBytes,createHash} from 'node:crypto';
export const tokenDigest = token => createHash('sha256').update(token).digest('hex');
export const newToken = () => randomBytes(32).toString('hex');
export const readBearer = header => typeof header==='string' && /^Bearer [a-f0-9]{64}$/.test(header) ? header.slice(7) : null;
export const validPassword = value => typeof value==='string' && value.length>=12 && Buffer.byteLength(value)<=72;
export const sessionValid = (session,admin,now=Date.now()) => Boolean(session && admin && session.version===admin.version && !admin.disabled && new Date(session.expiresAt).getTime()>now);
export function readConfig(env=process.env){
 const uri=env.MONGODB_URI; if(!uri||!/^mongodb(?:\+srv)?:\/\//.test(uri)||/USER:PASSWORD|CLUSTER/.test(uri))throw Error('Set MONGODB_URI to a real database');
 const origins=(env.FRONTEND_ORIGIN||'').split(',').map(s=>s.trim());
 if(!origins.length||origins.some(s=>{try{const u=new URL(s);return u.origin!==s||!(u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)));}catch{return true;}}))throw Error('Set exact FRONTEND_ORIGIN(s), HTTPS except localhost');
 const port=Number(env.PORT||4000);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
 if(env.TRUST_PROXY && !['0','1'].includes(env.TRUST_PROXY))throw Error('TRUST_PROXY must be 0 or 1');
 return {uri,origins,port,trustProxy:env.TRUST_PROXY==='1'};
}
