// Replaces the Claude-only features with calls to our own server.
(()=>{
const post=async(url,body,signal)=>{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Request failed");return j};
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=no;r.readAsDataURL(f)});
const ai=async(input,o={})=>{const messages=typeof input=="string"?[{role:"user",content:input}]:input;
const image=o.images?{type:o.images.type,data:await b64(o.images)}:null;
const j=await post("/api/chat",{messages,image,complex:o.modelTier=="complex"},o.signal);o.onText&&o.onText({text:j.text});return j};
ai.limits=async()=>({images:true});
const get=p=>fetch("/api/db?path="+encodeURIComponent(p)).then(r=>{if(!r.ok)throw new Error("load");return r.json()});
const watch=(p,make)=>(next,error)=>{let stop=false,last,t;const tick=async()=>{if(document.hidden){t=setTimeout(tick,5000);return}try{const j=await get(p),s=JSON.stringify(j);if(!stop&&s!==last){last=s;next(make(j))}}catch(e){if(!stop&&last===undefined)error&&error(e)}if(!stop)t=setTimeout(tick,5000)};tick();return()=>{stop=true;clearTimeout(t)}};
const doc=p=>({set:data=>post("/api/db",{path:p,data}),update:data=>post("/api/db",{path:p,data,merge:true}),onSnapshot:watch(p,j=>({exists:j.doc!==null,data:()=>j.doc,metadata:{}}))});
const db={doc,collection:p=>({doc:id=>doc(p+"/"+id),onSnapshot:watch(p,j=>({docs:j.docs.map(d=>({data:()=>d}))}))})};
window.claude={use:async n=>n=="sample"?ai:n=="db"?db:null};
})();
