import {change,limit} from '../lib/db.js';
export default async function handler(req,res){
  try{
    if(req.method!=='POST')return res.status(405).end();
    if(!await limit(req,'book',20))return res.status(429).json({error:'محاولات كثيرة، جرّب بعدين'});
    const {flights,names,phone,biz}=req.body;
    const ok=Array.isArray(flights)&&flights.length>0&&flights.length<3&&Array.isArray(names)&&names.length>0&&names.length<10&&names.every(n=>typeof n==='string'&&n.trim()&&n.length<80)&&/^[0-9+ ]{7,20}$/.test(phone);
    if(!ok)return res.status(400).json({error:'تأكد من الأسماء ورقم الموبايل'});
    const out=await change(db=>{
      const list=flights.map(id=>db.flights.find(f=>f.id===id)),k=biz?'seatsB':'seatsE';
      if(list.some(f=>!f||f[k]<names.length))return {error:'المقاعد ما تكفي'};
      list.forEach(f=>f[k]-=names.length);
      const price=list.reduce((s,f)=>s+f[biz?'priceB':'priceE'],0)*names.length;
      const b={id:'NN'+Date.now().toString(36).toUpperCase(),flights,names,phone,biz:!!biz,price,status:'بانتظار التأكيد',
        route:list.map(f=>`${f.from}-${f.to} ${f.date} ${f.dep}`).join(' | ')};
      db.bookings.unshift(b);return b;
    });
    res.status(out.error?409:200).json(out);
  }catch(e){console.error(e);res.status(500).json({error:'صار خطأ، جرّب مرة ثانية'})}
}
