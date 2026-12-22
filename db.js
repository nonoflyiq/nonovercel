const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const TOKEN=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
export async function redis(...cmd){
  const r=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOKEN},body:JSON.stringify(cmd)});
  const j=await r.json();if(j.error)throw new Error(j.error);return j.result;
}
export const load=async()=>JSON.parse(await redis('GET','nono')||'{"airlines":[],"flights":[],"bookings":[]}');
export async function change(fn){
  if(!await redis('SET','nono:lock','1','NX','EX',10))throw new Error('busy');
  try{const db=await load();const out=fn(db);await redis('SET','nono',JSON.stringify(db));return out}
  finally{await redis('DEL','nono:lock')}
}
export const isAdmin=req=>!!process.env.ADMIN_PASSWORD&&req.headers['x-admin']===encodeURIComponent(process.env.ADMIN_PASSWORD);
export async function limit(req,name,max){
  const k=`rl:${name}:${String(req.headers['x-forwarded-for']||'').split(',')[0]}`;
  const n=await redis('INCR',k);if(n===1)await redis('EXPIRE',k,3600);return n<=max;
}
