const {ready,over,ip}=require("../lib/redis");
module.exports=async(req,res)=>{
  const fail=(c,error)=>res.status(c).json({error});
  try{
    const KEY=process.env.GEMINI_API_KEY;
    if(req.method!="POST")return fail(405,"POST only");
    if(!KEY||!ready)return fail(500,"Server is not set up yet");
    const day=new Date().toISOString().slice(0,10);
    if(await over("ai:"+ip(req)+":"+Math.floor(Date.now()/60000),10,120)||await over("day:"+day,+process.env.DAILY_AI_LIMIT||500,90000))return fail(429,"Limit reached, try later");
    const b=req.body||{};
    const contents=(Array.isArray(b.messages)?b.messages:[]).slice(-20).filter(m=>m&&typeof m.content=="string"&&m.content).map(m=>({role:m.role=="assistant"?"model":"user",parts:[{text:m.content.slice(0,30000)}]}));
    while(contents.length&&contents[0].role!="user")contents.shift();
    if(!contents.length)return fail(400,"Empty message");
    if(b.image&&/^image\/(png|jpeg|webp)$/.test(b.image.type))contents[contents.length-1].parts.unshift({inlineData:{mimeType:b.image.type,data:String(b.image.data)}});
    const model=b.complex?process.env.GEMINI_SMART_MODEL||"gemini-3.8-flash":process.env.GEMINI_MODEL||"gemini-3.5-flash-lite";
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":KEY},body:JSON.stringify({contents})});
    const j=await r.json();
    if(!r.ok){console.error(j);return fail(502,"AI error")}
    const text=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||"").join("");
    res.status(200).json({text:text||"I couldn't answer that. Try asking another way."});
  }catch(e){console.error(e);fail(500,"Server error")}
};
