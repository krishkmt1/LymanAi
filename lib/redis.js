const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const TOKEN=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
exports.ready=!!(URL_&&TOKEN);
exports.redis=async(...cmd)=>{const r=await fetch(URL_,{method:"POST",headers:{Authorization:"Bearer "+TOKEN},body:JSON.stringify(cmd)});const j=await r.json();if(j.error)throw new Error(j.error);return j.result};
// true when this visitor or the whole site went over a limit
exports.over=async(key,max,seconds)=>{const n=await exports.redis("INCR",key);if(n==1)await exports.redis("EXPIRE",key,seconds);return n>max};
exports.ip=req=>String(req.headers["x-real-ip"]||req.headers["x-forwarded-for"]||"?").split(",")[0].trim();
