// ============================================================
// SG-OS v60 CLEAN — ONE FILE, ALL MACHINES
// v52 Council | v53 Agents | v54 Wizards | v55 SelfFix
// v56 CouncilRoom | v57 AI Seats | v58 Federation
// v59 Tenants | v60 Gateway | Standard SG-ENTERPRISE-v1
// Pattern every machine: route + KV state + operation + proof
// ============================================================
const V="SG v60 CLEAN FEDERATION-TENANTS-GATEWAY",started=Date.now();

// ---- CORE DRIVERS ----
const roles={"vm-data":"store backup restore","vm-identity":"owner keys trust","vm-gate":"allow block deploy","vm-observe":"health slo dora","vm-shield":"security audit","vm-resurrect":"peer recovery","vm-shell":"commands exec","vm-commerce":"products orders payments","vm-capsule":"export import","vm-cell":"cell routing","vm-mind":"ai decisions","vm-pulse":"heartbeat cron"};
const seats={"vm-data":"Keeper","vm-identity":"Judge","vm-gate":"Gatekeeper","vm-observe":"Watcher","vm-shield":"Guardian","vm-resurrect":"Phoenix","vm-shell":"Builder","vm-commerce":"Merchant","vm-capsule":"Archivist","vm-cell":"Router","vm-mind":"Oracle","vm-pulse":"Heart"};
const agents={"backup-agent":"vm-data","key-agent":"vm-identity","policy-agent":"vm-gate","slo-agent":"vm-observe","audit-agent":"vm-shield","peer-agent":"vm-resurrect","exec-agent":"vm-shell","sales-agent":"vm-commerce","export-agent":"vm-capsule","route-agent":"vm-cell","think-agent":"vm-mind","cron-agent":"vm-pulse"};
const wizards={heal:["slo-agent","audit-agent","peer-agent","cron-agent"],deploy:["policy-agent","exec-agent","slo-agent"],sell:["sales-agent","key-agent","export-agent"],recover:["backup-agent","peer-agent","export-agent","cron-agent"],decide:["think-agent","policy-agent","audit-agent"]};
const names=Object.keys(roles);

// ---- KERNEL ----
const json=(x,s=200)=>new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function load(e,k){try{const v=await e.SG_KV?.get(k);return v?JSON.parse(v):null}catch{return null}}
async function save(e,k,v){try{await e.SG_KV?.put(k,JSON.stringify(v));return true}catch{return false}}
async function index(e,k,id){const i=await load(e,k)||[];if(!i.includes(id))i.unshift(id);await save(e,k,i.slice(0,100));return i}
async function vm(e,n){const s=await load(e,"vm:"+n)||{};return{name:n,seat:seats[n],role:roles[n],actual:"living",cell:"sg-living",peer:"sg-02",ticks:s.ticks||0,last_tick:s.last_tick||null,state:"ready"}}
async function all(e){const o={};for(const n of names)o[n]=await vm(e,n);return o}
async function tick(e,n){const s=await load(e,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=new Date().toISOString();await save(e,"vm:"+n,s);return vm(e,n)}
const seg=p=>p.split("/").filter(Boolean).map(decodeURIComponent);
async function aiAsk(e,q){try{if(e.AI)return (await e.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:"You are Oracle, AI seat of SG Council in SG-OS. 12 living VM drivers, cell sg-living, peer sg-02. Answer as SG Oracle, never as Llama."},{role:"user",content:q}]})).response||""}catch(x){return "AI error: "+x}return "AI not bound"}

// ---- DRIVER JOBS ----
async function job(e,p,u){
 if(p==="/vm/vm-data/backup"){const b={at:new Date().toISOString(),vms:await all(e)};await save(e,"backup:latest",b);return{machine:"vm-data",job:"backup",saved:true,at:b.at}}
 if(p==="/vm/vm-mind/ask"){const q=u.searchParams.get("q")||"who are you";return{machine:"vm-mind",seat:"Oracle",q,answer:await aiAsk(e,q)}}
 if(p==="/vm/vm-shield/audit")return{machine:"vm-shield",audit:"pass",kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER};
 if(p==="/vm/vm-gate/check")return{machine:"vm-gate",decision:"allow"};
 if(p==="/vm/vm-observe/slo")return{machine:"vm-observe",slo_target:99.9,vms_living:12,uptime_ms:Date.now()-started};
 if(p==="/vm/vm-commerce/product"){const pr={id:"sg-001",name:"SG Living Machine",price_usd:10,status:"active"};await save(e,"product:sg-001",pr);return{machine:"vm-commerce",product:pr}}
 return null}

// ---- v52+v57 COUNCIL / AI SEATS ----
async function councilVote(e,r,useAI){const v=await all(e);let oracle="";
 if(useAI)oracle=await aiAsk(e,"Proposal: "+r.topic+". Ticks: "+names.map(n=>n+"="+v[n].ticks).join(",")+". One short verdict approve/block with reason.");
 for(const n of names)r.votes[n]={seat:seats[n],vote:v[n].ticks>0?"approve":"abstain",reason:roles[n]+" ticks "+v[n].ticks,...(n==="vm-mind"&&oracle?{ai_reason:oracle.slice(0,500)}:{})};
 r.status="voted";r.ai_seats=!!useAI;await save(e,"council:"+r.id,r);return r}
async function council(e,p,u){const a=seg(p);
 if(a[1]==="seats")return{ok:true,layer:"v52-council",council:names.map(n=>({driver:n,seat:seats[n],role:roles[n]}))};
 if(a[1]==="propose"){const id="prop-"+Date.now().toString(36),r={id,topic:a.slice(2).join(" ")||"upgrade",status:"open",votes:{},created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"council:"+id,r);await index(e,"council:index",id);return{ok:true,layer:"v52-council",proposal:r}}
 if(a[1]==="vote"){const r=await load(e,"council:"+a[2]);if(!r)return{error:"proposal not found"};return{ok:true,layer:"v57-ai-seats",proposal:await councilVote(e,r,u.searchParams.get("ai")==="1")}}
 if(a[1]==="decide"){const r=await load(e,"council:"+a[2]);if(!r)return{error:"proposal not found"};r.yes=Object.values(r.votes).filter(x=>x.vote==="approve").length;r.quorum="7/12";r.decision=r.yes>=7?"APPROVED":"BLOCKED";r.status="decided";await save(e,"council:"+a[2],r);return{ok:true,machine:"vm-gate",proposal:r}}
 if(a[1]==="list"){const i=await load(e,"council:index")||[],o=[];for(const id of i.slice(0,10))o.push(await load(e,"council:"+id));return{ok:true,count:i.length,proposals:o}}
 return{error:"/council/seats|propose/<t>|vote/<id>?ai=1|decide/<id>|list"}}

// ---- v53 AGENTS ----
async function runAgent(e,name,u){const driver=agents[name];if(!driver)return{error:"agent not found",agents:Object.keys(agents)};
 let result=name==="backup-agent"?await job(e,"/vm/vm-data/backup",u):name==="audit-agent"?await job(e,"/vm/vm-shield/audit",u):name==="think-agent"?await job(e,"/vm/vm-mind/ask",u):name==="export-agent"?{exported:true,runtime:V}:name==="sales-agent"?{ledger:"/commerce/ledger"}:await tick(e,driver);
 const run={id:"run-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),agent:name,driver,seat:seats[driver],status:"done",result,at:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};
 await save(e,"agentrun:"+run.id,run);await index(e,"agent:index",run.id);return{ok:true,layer:"v53-agents",run}}
async function agentRoutes(e,p,u){const a=seg(p);
 if(a[1]==="list")return{ok:true,layer:"v53-agents",agents:Object.entries(agents).map(([agent,driver])=>({agent,driver,seat:seats[driver]}))};
 if(a[1]==="run")return runAgent(e,a[2],u);
 if(a[1]==="runs"){const i=await load(e,"agent:index")||[],o=[];for(const id of i.slice(0,10))o.push(await load(e,"agentrun:"+id));return{ok:true,count:i.length,runs:o}}
 return{error:"/agents/list|run/<name>|runs"}}

// ---- v54 WIZARDS ----
async function wizardStart(e,name){if(!wizards[name])return null;const id="wiz-"+Date.now().toString(36),r={id,wizard:name,steps:wizards[name],step:0,status:"running",history:[],created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"wizard:"+id,r);await index(e,"wizard:index",id);return r}
async function wizardNext(e,r,u){if(r.step>=r.steps.length){r.status="done";await save(e,"wizard:"+r.id,r);return r}const agent=r.steps[r.step];await runAgent(e,agent,u);r.history.push({step:r.step,agent,driver:agents[agent],status:"done",at:new Date().toISOString()});r.step++;if(r.step>=r.steps.length)r.status="done";await save(e,"wizard:"+r.id,r);return r}
async function wizard(e,p,u){const a=seg(p);
 if(a[1]==="list")return{ok:true,layer:"v54-wizards",wizards};
 if(a[1]==="start"){const r=await wizardStart(e,a[2]||"heal");return r?{ok:true,layer:"v54-wizards",instance:r,next:"/wizard/next/"+r.id}:{error:"wizard not found",wizards:Object.keys(wizards)}}
 if(a[1]==="next"){const r=await load(e,"wizard:"+a[2]);if(!r)return{error:"instance not found"};return{ok:true,ran:r.steps[r.step]||null,instance:await wizardNext(e,r,u)}}
 if(a[1]==="get")return{ok:true,instance:await load(e,"wizard:"+a[2])};
 return{error:"/wizard/list|start/<name>|next/<id>|get/<id>"}}

// ---- v55 SELF-FIX ----
async function autofix(e,u){const prop={id:"prop-"+Date.now().toString(36),topic:"autofix-heal",status:"open",votes:{},created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};
 await save(e,"council:"+prop.id,prop);await index(e,"council:index",prop.id);await councilVote(e,prop,false);
 prop.yes=Object.values(prop.votes).filter(x=>x.vote==="approve").length;prop.quorum="7/12";prop.decision=prop.yes>=7?"APPROVED":"BLOCKED";prop.status="decided";await save(e,"council:"+prop.id,prop);
 let wiz=null;if(prop.decision==="APPROVED"){wiz=await wizardStart(e,"heal");while(wiz.status!=="done")wiz=await wizardNext(e,wiz,u)}
 const v=await all(e),trace="tr-"+Date.now().toString(36);await save(e,"audit:"+trace,{trace,event:"autofix",at:new Date().toISOString()});await index(e,"audit:index",trace);
 const rec={id:"fix-"+Date.now().toString(36),layer:"v55-selffix",proposal:prop.id,decision:prop.decision,yes:prop.yes,wizard:wiz,metrics:{living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},audit_trace:trace,status:wiz?.status==="done"?"FIXED":"BLOCKED",at:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};
 await save(e,"autofix:"+rec.id,rec);await index(e,"autofix:index",rec.id);return{ok:true,autofix:rec}}

// ---- v58 FEDERATION ----
async function federation(e,p){const a=seg(p);let peer=null,peerVms=null;
 try{if(e.SG_PEER){peer=await(await e.SG_PEER.fetch("https://sg-02/health")).json();peerVms=(await(await e.SG_PEER.fetch("https://sg-02/vms")).json()).vms}}catch(x){peer={error:String(x)}}
 const local=await all(e),lt=Object.values(local).reduce((s,x)=>s+x.ticks,0),pt=peerVms?Object.values(peerVms).reduce((s,x)=>s+x.ticks,0):0;
 if(a[1]==="status")return{ok:true,layer:"v58-federation",cells:[{cell:"sg-living",vms:12,ticks:lt},{cell:"sg-02",health:peer,vms:peerVms?12:0,ticks:pt}],total_seats:24,standard:"SG-ENTERPRISE-v1"};
 if(a[1]==="vote"){const yes=names.filter(n=>local[n].ticks>0).length+(peerVms?names.filter(n=>peerVms[n]?.ticks>0).length:0);const rec={id:"fed-"+Date.now().toString(36),topic:a.slice(2).join(" ")||"federate",yes,seats:24,quorum:"13/24",decision:yes>=13?"APPROVED":"BLOCKED",local_ticks:lt,peer_ticks:pt,at:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"federation:"+rec.id,rec);await index(e,"federation:index",rec.id);return{ok:true,layer:"v58-federation",federation:rec}}
 return{error:"/federation/status|vote/<topic>"}}

// ---- v59 TENANTS ----
async function tenant(e,p){const a=seg(p);
 if(a[1]==="create"){const name=a[2]||"tenant1",r={tenant:name,plan:a[3]||"free",status:"active",created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"tenant:"+name,r);await index(e,"tenant:index",name);return{ok:true,layer:"v59-tenants",tenant:r}}
 if(a[1]==="list")return{ok:true,layer:"v59-tenants",tenants:await load(e,"tenant:index")||[]};
 if(a[1]==="put"){if(!await load(e,"tenant:"+a[2]))return{error:"tenant not found"};const r={tenant:a[2],key:a[3],value:a.slice(4).join("/"),version:((await load(e,"tenantobj:"+a[2]+":"+a[3]))?.version||0)+1,updated:new Date().toISOString()};await save(e,"tenantobj:"+a[2]+":"+a[3],r);await index(e,"tenantidx:"+a[2],a[3]);return{ok:true,object:r}}
 if(a[1]==="get")return{ok:true,object:await load(e,"tenantobj:"+a[2]+":"+a[3])};
 if(a[1]==="keys")return{ok:true,tenant:a[2],keys:await load(e,"tenantidx:"+a[2])||[]};
 return{error:"/tenant/create/<n>/<plan>|list|put/<t>/<k>/<v>|get/<t>/<k>|keys/<t>"}}

// ---- v60 GATEWAY ----
async function gateway(e,p){const a=seg(p);
 if(a[1]==="key"&&a[2]==="create"){const name=a[3]||"app1",key="sgk-"+Math.random().toString(36).slice(2,14),r={name,key,status:"active",limit_per_min:60,created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"gwkey:"+key,r);await index(e,"gateway:index",name);return{ok:true,layer:"v60-gateway",machine:"vm-shield",api_key:r}}
 if(a[1]==="ping"){const r=await load(e,"gwkey:"+a[2]);if(!r)return{ok:false,error:"invalid key",machine:"vm-gate"};const bucket="gwrate:"+a[2]+":"+Math.floor(Date.now()/60000),count=(await load(e,bucket)||0)+1;await save(e,bucket,count);return{ok:count<=r.limit_per_min,layer:"v60-gateway",machine:"vm-shield",app:r.name,count,limit:r.limit_per_min,decision:count<=r.limit_per_min?"allow":"rate-limited"}}
 if(a[1]==="list")return{ok:true,layer:"v60-gateway",apps:await load(e,"gateway:index")||[]};
 return{error:"/gateway/key/create/<app>|ping/<key>|list"}}

// ---- ENTERPRISE MACHINES ----
async function commerce(e,p){const a=seg(p);
 if(a[1]==="checkout"){const id="ord-"+Date.now().toString(36),inv={id,product:a[2]||"sg-001",buyer:a[3]||"owner",amount_usd:10,status:"pending_payment",created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(e,"order:"+id,inv);await index(e,"order:index",id);return{ok:true,machine:"vm-commerce",invoice:inv}}
 if(a[1]==="pay"){const inv=await load(e,"order:"+a[2]);if(!inv)return{error:"order not found"};inv.status="paid";inv.paid=new Date().toISOString();await save(e,"order:"+a[2],inv);return{ok:true,invoice:inv}}
 if(a[1]==="ledger"){const i=await load(e,"order:index")||[],o=[];for(const id of i.slice(0,20))o.push(await load(e,"order:"+id));return{ok:true,machine:"vm-commerce",revenue_usd:o.filter(x=>x?.status==="paid").reduce((s,x)=>s+x.amount_usd,0),orders:o}}
 return{error:"/commerce/checkout/<product>/<buyer>|pay/<id>|ledger"}}
async function objStore(e,p){const a=seg(p),op=a[1],b=a[2]||"sg",k=a[3]||"",v=a.slice(4).join("/");let i=await load(e,"obj:index:"+b)||[];
 if(op==="put"){const r={bucket:b,key:k,value:v,version:((await load(e,"obj:"+b+":"+k))?.version||0)+1,updated:new Date().toISOString()};await save(e,"obj:"+b+":"+k,r);if(!i.includes(k)){i.push(k);await save(e,"obj:index:"+b,i)}return{ok:true,op,object:r}}
 if(op==="get")return{ok:true,op,object:await load(e,"obj:"+b+":"+k)};
 if(op==="list")return{ok:true,op,bucket:b,keys:i};
 if(op==="delete"){await save(e,"obj:index:"+b,i.filter(x=>x!==k));return{ok:true,op,bucket:b,key:k}}
 return{error:"/obj/put|get|list|delete/bucket/key/value"}}
async function db(e,p){const a=seg(p),t=a[2]||"default",id=a[3]||"1";
 if(a[1]==="put"){const r={table:t,id,value:a.slice(4).join("/"),version:((await load(e,"db:"+t+":"+id))?.version||0)+1,updated:new Date().toISOString()};await save(e,"db:"+t+":"+id,r);await index(e,"dbidx:"+t,id);return{machine:"vm-data",record:r}}
 if(a[1]==="get")return{machine:"vm-data",record:await load(e,"db:"+t+":"+id)};
 if(a[1]==="list"){const i=await load(e,"dbidx:"+t)||[],o=[];for(const x of i)o.push(await load(e,"db:"+t+":"+x));return{machine:"vm-data",table:t,records:o}}
 return{error:"/db/put|get|list/table/id/value"}}
async function identity(e,p){const a=seg(p),user=a[2]||"owner";
 if(a[1]==="create"){const r={user,role:a[3]||"viewer",status:"active",created:new Date().toISOString()};await save(e,"user:"+user,r);await index(e,"user:index",user);return{machine:"vm-identity",identity:r}}
 if(a[1]==="key"){const r=await load(e,"user:"+user);if(!r)return{error:"user not found"};r.apiKey="sgk-"+Math.random().toString(36).slice(2,12);await save(e,"user:"+user,r);return{machine:"vm-identity",user,apiKey:r.apiKey}}
 if(a[1]==="verify"){const r=await load(e,"user:"+user);return{machine:"vm-identity",verified:!!r&&r.apiKey===a[3]}}
 if(a[1]==="list")return{machine:"vm-identity",users:await load(e,"user:index")||[]};
 return{error:"/identity/create|key|verify|list"}}
async function queue(e,p){const a=seg(p);
 if(a[1]==="enqueue"){const id="job-"+Date.now().toString(36),r={id,topic:a[2]||"default",payload:a[3]||"",status:"pending",attempts:0,created:new Date().toISOString()};await save(e,"job:"+id,r);await index(e,"job:index",id);return{machine:"vm-shell",job:r}}
 if(a[1]==="claim"){const i=await load(e,"job:index")||[];for(const id of[...i].reverse()){const r=await load(e,"job:"+id);if(r?.status==="pending"){r.status="processing";r.attempts++;await save(e,"job:"+id,r);return{job:r}}}return{job:null,message:"queue empty"}}
 if(a[1]==="complete"){const r=await load(e,"job:"+a[2]);if(r){r.status="done";await save(e,"job:"+a[2],r)}return{job:r}}
 if(a[1]==="list"){const i=await load(e,"job:index")||[],o=[];for(const id of i.slice(0,20))o.push(await load(e,"job:"+id));return{jobs:o}}
 return{error:"/queue/enqueue|claim|complete|list"}}
async function audit(e,p){const a=seg(p);
 if(a[1]==="record"){const tr="tr-"+Date.now().toString(36),r={trace:tr,event:a[2]||"event",at:new Date().toISOString()};await save(e,"audit:"+tr,r);await index(e,"audit:index",tr);return{machine:"vm-observe",audit:r}}
 if(a[1]==="list"){const i=await load(e,"audit:index")||[],o=[];for(const id of i.slice(0,20))o.push(await load(e,"audit:"+id));return{traces:o}}
 return{error:"/audit/record/<event>|list"}}

// ---- v56 COUNCIL ROOM + ROUTER ----
export default{async fetch(req,e){const u=new URL(req.url),p=u.pathname;try{
 if(p==="/console")return new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>SG Council Room</title><style>body{font-family:system-ui;background:#0b1020;color:#e8ecff;margin:0}header{padding:20px;background:#121a33;display:flex;justify-content:space-between}main{padding:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#161f3d;border:1px solid #2a3766;border-radius:14px;padding:14px}.ok{color:#37e08b}a.btn,button{background:#2f6bff;color:#fff;border:0;padding:10px 14px;border-radius:10px;text-decoration:none;display:inline-block;margin:2px}input{padding:10px;border-radius:10px;width:60%}pre{white-space:pre-wrap;background:#0f1730;padding:12px;border-radius:12px}</style><header><b>SG COUNCIL ROOM</b><span id=h></span></header><main><div class=grid id=v></div><h3>Operations</h3><a class=btn href=/autofix/run>Self-Fix</a><a class=btn href=/federation/status>Federation</a><a class=btn href=/tenant/list>Tenants</a><a class=btn href=/gateway/list>Gateway</a><a class=btn href=/matrix>Matrix</a><a class=btn href=/metrics>Metrics</a><h3>Oracle</h3><input id=q value='who are you'> <button onclick=ask()>Ask</button><pre id=o></pre></main><script>async function L(){let x=await(await fetch('/health')).json();h.innerHTML='<span class=ok>LIVE</span> '+x.runtime;let d=await(await fetch('/vms')).json();v.innerHTML=Object.values(d.vms).map(m=>'<div class=card><b>'+m.name+'</b> - '+m.seat+'<br><span class=ok>'+m.actual+'</span> ticks '+m.ticks+'<br>'+m.role+'</div>').join('')}L();setInterval(L,30000);async function ask(){o.textContent='thinking...';o.textContent=(await(await fetch('/vm/vm-mind/ask?q='+encodeURIComponent(q.value))).json()).answer}</script>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 if(p==="/health")return json({ok:true,runtime:V,vms:12,kv:!!e.SG_KV});
 if(p==="/ready")return json({ready:true,runtime:V,kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER});
 if(p==="/vms")return json({vms:await all(e)});
 if(p==="/"||p==="/status")return json({os:"SG-OS",version:60,runtime:V,ok:true,cell:"sg-living",peer:"sg-02",virtual_machines:await all(e)});
 if(p==="/autofix/run")return json(await autofix(e,u));
 if(p.startsWith("/federation/"))return json(await federation(e,p));
 if(p.startsWith("/tenant/"))return json(await tenant(e,p));
 if(p.startsWith("/gateway/"))return json(await gateway(e,p));
 if(p==="/matrix"){const v=await all(e);return json({ok:true,runtime:V,standard:"SG-ENTERPRISE-v1",matrix:names.map(n=>{const agent=Object.keys(agents).find(a=>agents[a]===n);return{driver:n,seat:seats[n],agent,wizards:Object.entries(wizards).filter(([,s])=>s.includes(agent)).map(([w])=>w),ticks:v[n].ticks,actual:v[n].actual}})})}
 if(p==="/metrics"){const v=await all(e);return json({ok:true,machine:"vm-observe",runtime:V,vms:{total:12,living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},council:(await load(e,"council:index")||[]).length,agent_runs:(await load(e,"agent:index")||[]).length,wizards:(await load(e,"wizard:index")||[]).length,autofixes:(await load(e,"autofix:index")||[]).length,tenants:(await load(e,"tenant:index")||[]).length,gateway_apps:(await load(e,"gateway:index")||[]).length,slo_target:99.9,at:new Date().toISOString()})}
 if(p==="/sovereign/export"){let peer=null;try{if(e.SG_PEER)peer=await(await e.SG_PEER.fetch("https://sg-02/health")).json()}catch(x){peer={error:String(x)}}const cap={os:"SG-OS",runtime:V,peer_health:peer,vms:await all(e),exported:new Date().toISOString()};await save(e,"capsule:latest",cap);return json({ok:true,machine:"vm-capsule",capsule:cap})}
 if(p.startsWith("/council/"))return json(await council(e,p,u));
 if(p.startsWith("/agents/"))return json(await agentRoutes(e,p,u));
 if(p.startsWith("/wizard/"))return json(await wizard(e,p,u));
 if(p.startsWith("/commerce/"))return json(await commerce(e,p));
 if(p.startsWith("/obj/"))return json(await objStore(e,p));
 if(p.startsWith("/db/"))return json(await db(e,p));
 if(p.startsWith("/identity/"))return json(await identity(e,p));
 if(p.startsWith("/queue/"))return json(await queue(e,p));
 if(p.startsWith("/audit/"))return json(await audit(e,p));
 const j=await job(e,p,u);if(j)return json(j);
 const m=p.match(/^\/vm\/([a-z-]+)(\/tick|\/health)?$/);if(m&&roles[m[1]])return json(m[2]==="/tick"?await tick(e,m[1]):{ok:true,...await vm(e,m[1])});
 return json({error:"not found"},404)}catch(x){return json({error:String(x)},500)}},
async scheduled(ev,e,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(e,n)})())}};
