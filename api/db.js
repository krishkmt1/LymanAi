const {ready,redis,over,ip}=require("../lib/redis");
const OK=/^groups\/([a-z2-9]{8})(\/messages(?:\/([a-z2-9]{8}))?)?$/;
const str=(v,n)=>typeof v=="string"?v.slice(0,n):"";
const MONTH=60*60*24*30;
module.exports=async(req,res)=>{
  const fail=(c,error)=>res.status(c).json({error});
  try{
    if(!ready)return fail(500,"Database is not connected");
    const b=req.method=="POST"?req.body||{}:{};
    const m=String(req.method=="GET"?req.query.path:b.path).match(OK);
    if(!m)return fail(400,"Bad path");
    const [,gid,msgs,mid]=m,gkey="g:"+gid,mkey="m:"+gid;
    const old=JSON.parse(await redis("GET",gkey)||"null");
    if(req.method=="GET"){
      if(!msgs)return res.status(200).json({doc:old});
      const all=(await redis("HVALS",mkey)).map(x=>JSON.parse(x)).sort((a,c)=>a.at-c.at);
      return res.status(200).json({docs:all.slice(-100)});
    }
    if(await over("db:"+ip(req)+":"+Math.floor(Date.now()/60000),40,120))return fail(429,"Too fast");
    const d=b.data||{};
    if(mid){
      if(!old)return fail(404,"No such group");
      await redis("HSETNX",mkey,mid,JSON.stringify({by:str(d.by,30),text:str(d.text,4000),at:Date.now(),ai:!!d.ai}));
      await redis("EXPIRE",mkey,MONTH);await redis("EXPIRE",gkey,MONTH);
    }else if(!msgs){
      if(old&&!b.merge)return fail(403,"Group exists");
      await redis("SET",gkey,JSON.stringify({name:str(d.name,40)||old?.name||"My group",mode:["mention","question","always","off"].includes(d.mode)?d.mode:old?.mode||"mention"}),"EX",MONTH);
    }else return fail(400,"Bad path");
    res.status(200).json({ok:true});
  }catch(e){console.error(e);fail(500,"Server error")}
};
