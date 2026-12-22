import {load,change,isAdmin,limit} from '../lib/db.js';
export default async function handler(req,res){
  try{
    res.setHeader('Cache-Control','no-store');
    const tried=req.headers['x-admin'],admin=isAdmin(req);
    if(tried&&!admin){await limit(req,'login',20);return res.status(401).json({error:'كلمة السر غلط'})}
    if(req.method==='GET'){
      const db=await load();
      return res.json(admin?db:{airlines:db.airlines,flights:db.flights});
    }
    if(req.method!=='POST'||!admin)return res.status(401).json({error:'غير مسموح'});
    const {op,type,item}=req.body;
    if(!['airlines','flights','bookings'].includes(type))return res.status(400).json({error:'bad type'});
    if(item.logo&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.logo))return res.status(400).json({error:'bad logo'});
    await change(db=>{
      const list=db[type],i=list.findIndex(x=>x.id===item.id);
      if(op==='del'){if(i>=0)list.splice(i,1)}
      else if(type==='bookings'){
        const b=list[i];if(!b||b.status==='ملغي')return;
        if(item.status==='ملغي')for(const id of b.flights){const f=db.flights.find(f=>f.id===id);if(f)f[b.biz?'seatsB':'seatsE']+=b.names.length}
        b.status=item.status;
      }else if(i>=0)list[i]=item;else list.push({...item,id:crypto.randomUUID()});
    });
    res.json({ok:true});
  }catch(e){console.error(e);res.status(500).json({error:'صار خطأ بالسيرفر'})}
}
