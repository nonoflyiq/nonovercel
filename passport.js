const hits=new Map();
const PROMPT='Read the passport data page. Reply with JSON only, keys: ar (full name in Arabic/Persian script), en (full name in Latin letters), no, nat (in Arabic), sex (ذكر or أنثى), mother, place, birth, issue, expiry. Dates YYYY-MM-DD. "" for anything unreadable, never guess. If not a passport reply {}.';
export default async function handler(req,res){
  try{
    if(req.method!=='POST')return res.status(405).end();
    if(!process.env.ANTHROPIC_API_KEY)return res.status(500).json({error:'المفتاح ANTHROPIC_API_KEY مو مضاف بـ Vercel'});
    const k=String(req.headers['x-forwarded-for']).split(',')[0]+new Date().getHours(),n=(hits.get(k)||0)+1;hits.set(k,n);
    if(n>10)return res.status(429).json({error:'محاولات كثيرة، جرّب بعد ساعة'});
    const data=req.body?.image;
    if(typeof data!=='string'||data.length>4e6)return res.status(400).json({error:'image'});
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',
      headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:'claude-sonnet-5-6',max_tokens:4000,messages:[{role:'user',content:[
        {type:'image',source:{type:'base64',media_type:'image/jpeg',data}},{type:'text',text:PROMPT}]}]})});
    const j=await r.json();if(!r.ok){console.error(j);return res.status(502).json({error:'خدمة القراءة رفضت: '+(j.error?.message||r.status)})}
    const text=j.content.filter(c=>c.type==='text').map(c=>c.text).join('');
    res.json(JSON.parse(text.match(/\{[\s\S]*\}/)[0]));
  }catch(e){console.error(e);res.status(500).json({error:'ما كدرت أقرا الصورة، جرّب صورة أوضح'})}
}
