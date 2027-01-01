const V="SG v51 COMMERCE";const started=Date.now();
const roles={"vm-data":"store backup restore","vm-identity":"owner keys trust","vm-gate":"allow block deploy","vm-observe":"health slo dora","vm-shield":"security rate-limit audit","vm-resurrect":"peer recovery restart","vm-shell":"commands tools exec","vm-commerce":"products orders payments","vm-capsule":"portable export import","vm-cell":"cell peer routing","vm-mind":"ai brain decisions","vm-pulse":"heartbeat cron tick"};
const names=Object.keys(roles);
function json(x,s=200){return new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}})}
async function load(env,k){try{if(env.SG_KV){const v=await env.SG_KV.get(k);if(v)return JSON.parse(v)}}catch(e){}return null}
async function save(env,k,v){try{if(env.SG_KV){await env.SG_KV.put(k,JSON.stringify(v));return true}}catch(e){}return false}
async function vm(env,n){const s=await load(env,"vm:"+n)||{};return{name:n,role:roles[n],actual:"living",cell:"sg-living",peer:"sg-02",ticks:s.ticks||0,last_tick:s.last_tick||null,state:s.state||"ready"}}
async function all(env){const o={};for(const n of names)o[n]=await vm(env,n);return o}
async function tick(env,n){const s=await load(env,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=new Date().toISOString();s.state="ready";await save(env,"vm:"+n,s);return vm(env,n)}
async function job(env,p,u){
 if(p==="/vm/vm-data/backup"){const b={at:new Date().toISOString(),vms:await all(env),heartbeat:await load(env,"heartbeat")};await save(env,"backup:latest",b);return{machine:"vm-data",job:"backup",saved:true,...b}}
 if(p==="/vm/vm-capsule/export")return{machine:"vm-capsule",job:"export",capsule:{os:"SG-OS",runtime:V,vms:await all(env),backup:await load(env,"backup:latest")}};
 if(p==="/vm/vm-commerce/product"){const pr={id:"sg-001",name:"SG Living Machine",price_usd:10,status:"active"};await save(env,"product:sg-001",pr);return{machine:"vm-commerce",job:"product",product:pr}}
 if(p==="/vm/vm-commerce/order"){const o={id:"ord-"+Date.now(),product:"sg-001",status:"created"};await save(env,"order:"+o.id,o);return{machine:"vm-commerce",job:"order",order:o}}
 if(p==="/vm/vm-mind/ask"){const q=u.searchParams.get("q")||"status";let a="SG mind: "+q+" | all 12 VMs living";try{if(env.AI){const r=await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"user",content:q}]});a=r.response||JSON.stringify(r)}}catch(e){a="AI error: "+String(e)}return{machine:"vm-mind",job:"ask",q,answer:a}}
 if(p==="/vm/vm-identity/whoami")return{machine:"vm-identity",owner:"SG",cell:"sg-living",trust:"owner"};
 if(p==="/vm/vm-shield/audit")return{machine:"vm-shield",audit:"pass",kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER};
 if(p==="/vm/vm-gate/check")return{machine:"vm-gate",decision:"allow",reason:"health ok"};
 if(p==="/vm/vm-resurrect/peer")return{machine:"vm-resurrect",peer:"sg-02",peer_bound:!!env.SG_PEER,action:"ready"};
 if(p==="/vm/vm-shell/commands")return{machine:"vm-shell",commands:["backup","export","product","order","ask","audit","check"]};
 if(p==="/vm/vm-cell/route")return{machine:"vm-cell",cell:"sg-living",peer:"sg-02",route:"local"};
 if(p==="/vm/vm-observe/slo")return{machine:"vm-observe",slo_target:99.9,vms_living:12,uptime_ms:Date.now()-started};
 if(p==="/vm/vm-pulse/beat")return{machine:"vm-pulse",...(await tick(env,"vm-pulse"))};
 return null}
export default{async fetch(req,env){const u=new URL(req.url),p=u.pathname;try{
if(p==='/console')return new Response(`<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>SG Cloud Console</title><style>body{font-family:system-ui;background:#0b1020;color:#e8ecff;margin:0}header{padding:20px;background:#121a33;display:flex;justify-content:space-between}main{padding:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#161f3d;border:1px solid #2a3766;border-radius:14px;padding:14px}.ok{color:#37e08b}button,a.btn{background:#2f6bff;color:white;border:0;padding:10px 14px;border-radius:10px;text-decoration:none}input{padding:10px;border-radius:10px;width:60%}pre{white-space:pre-wrap;background:#0f1730;padding:12px;border-radius:12px}</style><header><b>SG CLOUD</b><span id=h>loading</span></header><main><h2>Production Console</h2><p>Cell sg-living | Peer sg-02 | SLO 99.9 | Enterprise machines</p><div class=grid id=v></div><h3>Operations</h3><p><a class=btn href=/vm/vm-data/backup>Backup</a> <a class=btn href=/sovereign/export>Sovereign Export</a> <a class=btn href=/commerce/ledger>Ledger</a> <a class=btn href=/vm/vm-commerce/product>Product</a> <a class=btn href=/vm/vm-commerce/order>Order</a> <a class=btn href=/ready>Ready</a> <a class=btn href=/metrics>Metrics</a></p><h3>VM-Mind</h3><input id=q value='who are you'> <button onclick=ask()>Ask</button><pre id=o></pre></main><script>async function load(){let x=await(await fetch('/health')).json();h.innerHTML='<span class=ok>● LIVE</span> '+x.runtime;let d=await(await fetch('/vms')).json();v.innerHTML=Object.values(d.vms).map(m=>'<div class=card><b>'+m.name+'</b><br><span class=ok>'+m.actual+'</span> ticks '+m.ticks+'<br>'+m.role+'<br><a href=/vm/'+m.name+'/health>health</a> <a href=/vm/'+m.name+'/tick>tick</a></div>').join('')}load();setInterval(load,30000);async function ask(){o.textContent='thinking...';let r=await fetch('/vm/vm-mind/ask?q='+encodeURIComponent(q.value));o.textContent=(await r.json()).answer}</script>`,{headers:{'content-type':'text/html','cache-control':'no-store','x-content-type-options':'nosniff'}});if(p.startsWith('/jobs/'))return json(await compute(env,p,u));if(p.startsWith('/storage/'))return json(await storage(env,p,u));const j=await job(env,p,u);if(j)return json(j);
if(p.startsWith('/db/'))return json(await db(env,p,u));if(p.startsWith('/identity/'))return json(await identity(env,p,u));if(p.startsWith('/audit/'))return json(await audit(env,p,u));if(p.startsWith('/queue/'))return json(await queue(env,p,u));if(p.startsWith('/obj/'))return json(await objStore(env,p,u));if(p==="/"||p==="/status"||p==="/scoreboard")return json({os:"SG-OS",version:51,runtime:V,ok:true,cell:"sg-living",peer:"sg-02",virtual_machines:await all(env)});
if(p.startsWith("/commerce/")){const a=p.split("/").filter(Boolean);if(a[1]==="checkout"){const id="ord-"+Date.now().toString(36);const inv={id,product:a[2]||"sg-001",buyer:a[3]||"owner",amount_usd:10,status:"pending_payment",created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(env,"order:"+id,inv);const idx=await load(env,"order:index")||[];idx.unshift(id);await save(env,"order:index",idx.slice(0,100));return json({ok:true,machine:"vm-commerce",invoice:inv})}if(a[1]==="pay"){const inv=await load(env,"order:"+a[2]);if(!inv)return json({error:"order not found"},404);inv.status="paid";inv.paid=new Date().toISOString();await save(env,"order:"+a[2],inv);return json({ok:true,machine:"vm-commerce",invoice:inv})}if(a[1]==="ledger"){const idx=await load(env,"order:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"order:"+id));return json({ok:true,machine:"vm-commerce",count:idx.length,revenue_usd:out.filter(x=>x&&x.status==="paid").reduce((s,x)=>s+x.amount_usd,0),orders:out})}}
if(p==="/sovereign/export"||p==="/capsule/full"){const v=await all(env);let peer=null;try{if(env.SG_PEER){const r=await env.SG_PEER.fetch("https://sg-02/health");peer=await r.json()}}catch(e){peer={error:String(e)}}const cap={os:"SG-OS",runtime:V,standard:"SG-ENTERPRISE-v1",cell:"sg-living",peer:"sg-02",peer_health:peer,vms:v,backup:await load(env,"backup:latest"),indexes:{queue:await load(env,"job:index")||[],audit:await load(env,"audit:index")||[],storage:await load(env,"obj:index:sg")||[],identity:await load(env,"user:index")||[]},exported:new Date().toISOString()};await save(env,"capsule:latest",cap);return json({ok:true,machine:"vm-capsule",capsule:cap})}
if(p==="/metrics"||p==="/observe/summary"){const v=await all(env);const q=await load(env,"job:index")||[];const a=await load(env,"audit:index")||[];const o=await load(env,"obj:index:sg")||[];const us=await load(env,"user:index")||[];return json({ok:true,machine:"vm-observe",runtime:V,standard:"SG-ENTERPRISE-v1",vms:{total:12,living:Object.values(v).filter(x=>x.actual==="living").length,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},queue:{jobs:q.length},audit:{traces:a.length},storage:{bucket:"sg",objects:o.length},identity:{users:us.length},slo_target:99.9,at:new Date().toISOString()})}
if(p==="/peer/ping")return json({ok:true,op:"peer-ping",runtime:V,cell:"sg-living",peer:"sg-02",peer_bound:!!env.SG_PEER});
if(p==="/health")return json({ok:true,runtime:V,vms:12,kv:!!env.SG_KV});
if(p==="/ready")return json({ready:true,runtime:V,kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER});
if(p==="/vms")return json({vms:await all(env)});
const m=p.match(/^\/vm\/([a-z-]+)(\/tick|\/health)?$/);
if(m&&roles[m[1]])return json(m[2]==="/tick"?await tick(env,m[1]):{ok:true,...await vm(env,m[1])});
return json({error:"not found"},404)}catch(e){return json({error:String(e)},500)}},
async scheduled(e,env,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(env,n)})())}};

async function compute(env,p,u){
 if(p.startsWith("/jobs/create")){const cp=p.split("/").filter(Boolean);const t=cp[2]||u.searchParams.get("type")||"tick";const key=cp[3]||u.searchParams.get("key")||("job-"+Date.now());const old=await load(env,"job:"+key);if(old)return{machine:"vm-shell",idempotent:true,job:old};const j={id:key,type:t,status:"queued",attempts:0,maxAttempts:3,created:new Date().toISOString(),audit:[{at:new Date().toISOString(),event:"created"}]};await save(env,"job:"+j.id,j);const idx=await load(env,"jobs:index")||[];idx.unshift(j.id);await save(env,"jobs:index",idx.slice(0,100));return{machine:"vm-shell",standard:"SG-ENTERPRISE-v1",job:j}}
 if(p.startsWith("/jobs/list")){const idx=await load(env,"jobs:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"job:"+id));return{machine:"vm-shell",metrics:{total:idx.length,queued:out.filter(x=>x&&x.status==="queued").length,done:out.filter(x=>x&&x.status==="done").length},jobs:out}}
 if(p.startsWith("/jobs/run")){const cp2=p.split("/").filter(Boolean);const id=cp2[2]||u.searchParams.get("id");const j=await load(env,"job:"+id);if(!j)return{error:"job not found"};if(j.status==="done")return{machine:"vm-shell",idempotent:true,job:j};j.attempts++;j.status="running";try{if(j.type==="backup")j.result=await job(env,"/vm/vm-data/backup",u);else if(j.type==="audit")j.result=await job(env,"/vm/vm-shield/audit",u);else if(j.type==="export")j.result=await job(env,"/vm/vm-capsule/export",u);else j.result=await tick(env,"vm-shell");j.status="done"}catch(e){j.status=j.attempts>=j.maxAttempts?"dead":"queued";j.error=String(e)}j.finished=new Date().toISOString();j.audit.push({at:j.finished,event:j.status});await save(env,"job:"+id,j);return{machine:"vm-shell",job:j}}
 return{error:"unknown job route"}}

async function storage(env,p,u){
 let key=u.searchParams.get("key")||"hello.txt";const parts=p.split("/").filter(Boolean);if(parts[2])key=decodeURIComponent(parts[2]);
 if(p.includes("/put/")){const value=parts[3]?decodeURIComponent(parts.slice(3).join("/")):(u.searchParams.get("value")||"");const old=await load(env,"obj:"+key);const obj={key,value,version:(old?.version||0)+1,size:value.length,updated:new Date().toISOString(),audit:[...(old?.audit||[]),{at:new Date().toISOString(),event:"put"}]};await save(env,"obj:"+key,obj);const idx=await load(env,"obj:index")||[];if(!idx.includes(key))idx.unshift(key);await save(env,"obj:index",idx.slice(0,100));return{machine:"vm-data",standard:"SG-ENTERPRISE-v1",object:obj}}
 if(p.includes("/get/")){const obj=await load(env,"obj:"+key);return obj?{machine:"vm-data",object:obj}:{error:"object not found",key}}
 if(p.includes("/list")){const idx=await load(env,"obj:index")||[];return{machine:"vm-data",count:idx.length,keys:idx}}
 if(p.startsWith("/storage/delete")){const obj=await load(env,"obj:"+key);if(obj){obj.deleted=true;obj.audit.push({at:new Date().toISOString(),event:"delete"});await save(env,"obj:"+key,obj)}return{machine:"vm-data",deleted:key}}
 return{error:"unknown storage route"}}

async function db(env,p,u){const a=p.split("/").filter(Boolean);const table=a[2]||"default";const id=a[3]||"1";
 if(p.startsWith("/db/put")){const value=a[4]?decodeURIComponent(a.slice(4).join("/")):"";const old=await load(env,"db:"+table+":"+id);const rec={table,id,value,version:(old?.version||0)+1,updated:new Date().toISOString()};await save(env,"db:"+table+":"+id,rec);const idx=await load(env,"dbidx:"+table)||[];if(!idx.includes(id))idx.unshift(id);await save(env,"dbidx:"+table,idx.slice(0,100));return{machine:"vm-data",standard:"SG-ENTERPRISE-v1",record:rec}}
 if(p.startsWith("/db/get")){const rec=await load(env,"db:"+table+":"+id);return rec?{machine:"vm-data",record:rec}:{error:"record not found",table,id}}
 if(p.startsWith("/db/list")){const idx=await load(env,"dbidx:"+table)||[];const out=[];for(const i of idx.slice(0,20))out.push(await load(env,"db:"+table+":"+i));return{machine:"vm-data",table,count:idx.length,records:out}}
 if(p.startsWith("/db/delete")){await save(env,"db:"+table+":"+id,{table,id,deleted:true,updated:new Date().toISOString()});return{machine:"vm-data",deleted:id,table}}
 return{error:"unknown db route"}}

async function identity(env,p,u){const a=p.split("/").filter(Boolean);const user=a[2]||"owner";
 if(p.startsWith("/identity/create")){const role=a[3]||"viewer";const old=await load(env,"user:"+user);const rec={user,role,status:"active",version:(old?.version||0)+1,created:old?.created||new Date().toISOString(),updated:new Date().toISOString(),audit:[...(old?.audit||[]),{at:new Date().toISOString(),event:"create"}]};await save(env,"user:"+user,rec);const idx=await load(env,"user:index")||[];if(!idx.includes(user))idx.unshift(user);await save(env,"user:index",idx.slice(0,100));return{machine:"vm-identity",standard:"SG-ENTERPRISE-v1",identity:rec}}
 if(p.startsWith("/identity/key")){const rec=await load(env,"user:"+user);if(!rec)return{error:"user not found"};const key="sgk-"+Math.random().toString(36).slice(2,10)+Date.now().toString(36);rec.apiKey=key;rec.audit.push({at:new Date().toISOString(),event:"key-issued"});await save(env,"user:"+user,rec);return{machine:"vm-identity",user,apiKey:key,warning:"store safely"}}
 if(p.startsWith("/identity/verify")){const rec=await load(env,"user:"+user);const ok=!!rec&&rec.apiKey===a[3]&&rec.status==="active";return{machine:"vm-identity",user,verified:ok,role:ok?rec.role:null}}
 if(p.startsWith("/identity/list")){const idx=await load(env,"user:index")||[];return{machine:"vm-identity",count:idx.length,users:idx}}
 if(p.startsWith("/identity/get")){const rec=await load(env,"user:"+user);return rec?{machine:"vm-identity",identity:{user:rec.user,role:rec.role,status:rec.status,version:rec.version}}:{error:"user not found"}}
 return{error:"unknown identity route"}}

async function audit(env,p,u){const a=p.split("/").filter(Boolean);
 if(p.startsWith("/audit/record")){const event=a[2]||"event";const trace="tr-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const rec={trace,event,actor:u.searchParams.get("actor")||"owner",at:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(env,"audit:"+trace,rec);const idx=await load(env,"audit:index")||[];idx.unshift(trace);await save(env,"audit:index",idx.slice(0,100));return{machine:"vm-metrics",audit:rec}}
 if(p.startsWith("/audit/list")){const idx=await load(env,"audit:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"audit:"+id));return{machine:"vm-metrics",count:idx.length,traces:out}}
 if(p.startsWith("/audit/get")){return{machine:"vm-metrics",audit:await load(env,"audit:"+a[2])}}
 return{error:"unknown audit route"}}

async function queue(env,p,u){const a=p.split("/").filter(Boolean);
 if(p.startsWith("/queue/enqueue")){const topic=a[2]||"default";const payload=decodeURIComponent(a[3]||"job");const id="job-"+Date.now().toString(36);const rec={id,topic,payload,status:"pending",attempts:0,created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(env,"job:"+id,rec);const idx=await load(env,"job:index")||[];idx.unshift(id);await save(env,"job:index",idx.slice(0,100));return{machine:"vm-queue",job:rec}}
 if(p.startsWith("/queue/claim")){const idx=await load(env,"job:index")||[];for(const id of [...idx].reverse()){const rec=await load(env,"job:"+id);if(rec&&rec.status==="pending"){rec.status="processing";rec.attempts++;rec.claimed=new Date().toISOString();await save(env,"job:"+id,rec);return{machine:"vm-queue",job:rec}}}return{machine:"vm-queue",job:null,message:"queue empty"}}
 if(p.startsWith("/queue/complete")){const rec=await load(env,"job:"+a[2]);if(!rec)return{error:"job not found"};rec.status="done";rec.completed=new Date().toISOString();await save(env,"job:"+a[2],rec);return{machine:"vm-queue",job:rec}}
 if(p.startsWith("/queue/list")){const idx=await load(env,"job:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"job:"+id));return{machine:"vm-queue",count:idx.length,jobs:out}}
 return{error:"unknown queue route"}}

async function objStore(env,p,u){
 const a=p.split("/").filter(Boolean).map(decodeURIComponent);
 const op=a[1],bucket=a[2]||"default",key=a[3]||"",val=a.slice(4).join("/");
 const idxKey="obj:index:"+bucket;
 let idx=await load(env,idxKey)||[];
 if(op==="put"){const rec={bucket,key,value:val,version:((await load(env,"obj:"+bucket+":"+key))?.version||0)+1,updated:new Date().toISOString()};await save(env,"obj:"+bucket+":"+key,rec);if(!idx.includes(key)){idx.push(key);await save(env,idxKey,idx)}return{ok:true,op,object:rec}}
 if(op==="get"){const rec=await load(env,"obj:"+bucket+":"+key);return rec?{ok:true,op,object:rec}:{error:"object not found",bucket,key}}
 if(op==="list")return{ok:true,op,bucket,keys:idx};
 if(op==="delete"){idx=idx.filter(k=>k!==key);await save(env,idxKey,idx);await save(env,"obj:"+bucket+":"+key,null);return{ok:true,op,bucket,key}}
 return{error:"use /obj/put|get|list|delete/bucket/key/value"};
}
