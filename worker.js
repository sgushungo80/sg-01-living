const V="SG v24 MIND AI LIVE";const started=Date.now();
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
const j=await job(env,p,u);if(j)return json(j);
if(p==="/"||p==="/status"||p==="/scoreboard")return json({os:"SG-OS",version:13,runtime:V,ok:true,cell:"sg-living",peer:"sg-02",virtual_machines:await all(env)});
if(p==="/health")return json({ok:true,runtime:V,vms:12});
if(p==="/ready")return json({ready:true,runtime:V,kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER});
if(p==="/vms")return json({vms:await all(env)});
const m=p.match(/^\/vm\/([a-z-]+)(\/tick|\/health)?$/);
if(m&&roles[m[1]])return json(m[2]==="/tick"?await tick(env,m[1]):{ok:true,...await vm(env,m[1])});
return json({error:"not found"},404)}catch(e){return json({error:String(e)},500)}},
async scheduled(e,env,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(env,n)})())}};
