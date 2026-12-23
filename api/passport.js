const KEY=(process.env.GEMINI_API_KEY||'').replace(/[\s"']/g,'');
const INFO=KEY?`المفتاح من Vercel، يبدأ ${KEY.slice(0,3)}، طوله ${KEY.length}`:'GEMINI_API_KEY مو موجود بهذا المشروع';
const MODELS=['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite'];
const hits=new Map();
const PROMPT='Read the passport data page. Reply with JSON only, keys: ar (full name in Arabic/Persian script), en (full name in Latin letters), no, nat (in Arabic), sex (ذكر or أنثى), mother, place, birth, issue, expiry. Dates YYYY-MM-DD. "" for anything unreadable, never guess. If not a passport reply {}.';
export default async function handler(req,res){
  try{
    if(req.method==='GET')return res.json({key:INFO});
    if(req.method!=='POST')return res.status(405).end();
    if(!KEY)return res.status(500).json({error:INFO});
    const k=String(req.headers['x-forwarded-for']).split(',')[0]+new Date().getHours(),n=(hits.get(k)||0)+1;hits.set(k,n);
    if(n>10)return res.status(429).json({error:'محاولات كثيرة، جرّب بعد ساعة'});
    const data=req.body?.image;
    if(typeof data!=='string'||data.length>4e6)return res.status(400).json({error:'الصورة مو صالحة أو كبيرة'});
    let r,j;
    for(const model of MODELS){
      r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',
      headers:{'content-type':'application/json','x-goog-api-key':KEY},
      body:JSON.stringify({contents:[{parts:[{inline_data:{mime_type:'image/jpeg',data}},{text:PROMPT}]}],generationConfig:{responseMimeType:'application/json'}})});
      j=await r.json();
      if(r.ok||![404,429,500,503].includes(r.status))break;
    }
    if(!r.ok){console.error(j);return res.status(502).json({error:'Gemini رفض: '+(j.error?.message||r.status)+' ('+INFO+')'})}
    const text=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');
    res.json(JSON.parse(text.match(/\{[\s\S]*\}/)[0]));
  }catch(e){console.error(e);res.status(500).json({error:'ما كدرت أقرا الصورة، جرّب صورة أوضح'})}
}
