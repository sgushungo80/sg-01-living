// SG-OS v66 — ONE FILE, MACHINES AS DEFINITIONS
// Patterns: Registry | Factory | Generic Collection | Route Compiler | Job Table
const V="SG v66 MACHINE-FACTORY",STD="SG-ENTERPRISE-v1",now=()=>new Date().toISOString(),uid=p=>p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const json=(x,s=200)=>new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
// 1) REGISTRY: driver -> [seat, agent, role]
const DRIVERS={"vm-data":["Keeper","backup-agent","store backup"],"vm-identity":["Judge","key-agent","owner keys"],"vm-gate":["Gatekeeper","policy-agent","allow block"],"vm-observe":["Watcher","slo-agent","health slo"],"vm-shield":["Guardian","audit-agent","security audit"],"vm-resurrect":["Phoenix","peer-agent","peer recovery"],"vm-shell":["Builder","exec-agent","commands exec"],"vm-commerce":["Merchant","sales-agent","orders payments"],"vm-capsule":["Archivist","export-agent","export import"],"vm-cell":["Router","route-agent","cell routing"],"vm-mind":["Oracle","think-agent","ai decisions"],"vm-pulse":["Heart","cron-agent","heartbeat cron"]};
const names=Object.keys(DRIVERS),seat=n=>DRIVERS[n][0],AGENTS=Object.fromEntries(names.map(n=>[DRIVERS[n][1],n]));
const WIZARDS={heal:["slo-agent","audit-agent","peer-agent","cron-agent"],deploy:["policy-agent","exec-agent","slo-agent"],sell:["sales-agent","key-agent","export-agent"],recover:["backup-agent","peer-agent","export-agent","cron-agent"],decide:["think-agent","policy-agent","audit-agent"]};
// 2) KERNEL: generic collection, every machine stores same way
const load=async(e,k)=>{try{const v=await e.SG_KV?.get(k);return v?JSON.parse(v):null}catch{return null}};
const save=async(e,k,v)=>{try{await e.SG_KV?.put(k,JSON.stringify(v))}catch{}};
const idx=async(e,k,id)=>{const i=await load(e,k)||[];if(!i.includes(id))i.unshift(id);await save(e,k,i.slice(0,100))};
const put=async(e,c,id,r)=>{r={id,...r,standard:STD};await save(e,c+":"+id,r);await idx(e,c+":index",id);return r};
const list=async(e,c,n=10)=>{const i=await load(e,c+":index")||[],o=[];for(const id of i.slice(0,n))o.push(await load(e,c+":"+id));return{count:i.length,items:o}};
const vm=async(e,n)=>{const s=await load(e,"vm:"+n)||{};return{name:n,seat:seat(n),agent:DRIVERS[n][1],role:DRIVERS[n][2],actual:"living",cell:"sg-living",peer:"sg-02",ticks:s.ticks||0,state:"ready"}};
const all=async e=>Object.fromEntries(await Promise.all(names.map(async n=>[n,await vm(e,n)])));
const tick=async(e,n)=>{const s=await load(e,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=now();await save(e,"vm:"+n,s);return vm(e,n)};
const ai=async(e,q)=>{try{return e.AI?(await e.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:"You are Oracle, AI seat of SG Council, SG-OS, 12 living drivers, cell sg-living peer sg-02. Never say Llama."},{role:"user",content:q}]})).response||"":"AI not bound"}catch(x){return "AI error: "+x}};
// 3) JOB TABLE: special agent work, default = tick driver
const JOBS={"backup-agent":async e=>{await save(e,"backup:latest",{at:now(),vms:await all(e)});return{saved:true}},"audit-agent":async e=>({audit:"pass",kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER}),"think-agent":async(e,u)=>({answer:await ai(e,u.searchParams.get("q")||"status")}),"export-agent":async()=>({exported:true,runtime:V})};
async function runAgent(e,name,u){const d=AGENTS[name];if(!d)return{error:"agent not found"};const result=JOBS[name]?await JOBS[name](e,u):await tick(e,d);return{ok:true,run:await put(e,"agentrun",uid("run"),{agent:name,driver:d,seat:seat(d),status:"done",result,at:now()})}}
async function vote(e,r,useAI){const v=await all(e),o=useAI?await ai(e,"Proposal "+r.topic+" ticks "+names.map(n=>n+"="+v[n].ticks).join(",")+" approve/block short"):"";for(const n of names)r.votes[n]={seat:seat(n),vote:v[n].ticks>0?"approve":"abstain",...(n==="vm-mind"&&o?{ai_reason:o.slice(0,500)}:{})};r.status="voted";await save(e,"council:"+r.id,r);return r}
async function decide(e,r){r.yes=Object.values(r.votes).filter(x=>x.vote==="approve").length;r.quorum="7/12";r.decision=r.yes>=7?"APPROVED":"BLOCKED";r.status="decided";await save(e,"council:"+r.id,r);await put(e,"memory",uid("mem"),{kind:"decision",text:r.topic+" "+r.decision+" "+r.yes+"/12",at:now()});return r}
async function wizard(e,name,u,auto){if(!WIZARDS[name])return null;let r=await put(e,"wizard",uid("wiz"),{wizard:name,steps:WIZARDS[name],step:0,status:"running",history:[],created:now()});const step=async()=>{const a=r.steps[r.step];if(a){await runAgent(e,a,u);r.history.push({step:r.step,agent:a,driver:AGENTS[a],status:"done",at:now()});r.step++}if(r.step>=r.steps.length)r.status="done";await save(e,"wizard:"+r.id,r);return r};if(auto)while(r.status!=="done")await step();return{instance:r,step}};
const peer=async(e,path)=>{try{return e.SG_PEER?await(await e.SG_PEER.fetch("https://sg-02"+path)).json():null}catch(x){return{error:String(x)}}};
// 4) MACHINE FACTORY: add machine = add 1 definition here, nothing else
const MACHINES=[
{name:"council",driver:"vm-gate",actions:{
 "seats":async()=>({council:names.map(n=>({driver:n,seat:seat(n),role:DRIVERS[n][2]}))}),
 "propose/:topic":async(e,a)=>({proposal:await put(e,"council",uid("prop"),{topic:a.topic.replaceAll("-"," "),status:"open",votes:{},created:now()})}),
 "vote/:id":async(e,a,u)=>{const r=await load(e,"council:"+a.id);return r?{proposal:await vote(e,r,u.searchParams.get("ai")==="1")}:{error:"not found"}},
 "decide/:id":async(e,a)=>{const r=await load(e,"council:"+a.id);return r?{proposal:await decide(e,r)}:{error:"not found"}},
 "list":async e=>list(e,"council")}},
{name:"agents",driver:"vm-shell",actions:{
 "list":async()=>({agents:Object.entries(AGENTS).map(([agent,driver])=>({agent,driver,seat:seat(driver)}))}),
 "run/:name":async(e,a,u)=>runAgent(e,a.name,u),
 "runs":async e=>list(e,"agentrun")}},
{name:"wizard",driver:"vm-pulse",actions:{
 "list":async()=>({wizards:WIZARDS}),
 "start/:name":async(e,a,u)=>{const w=await wizard(e,a.name,u,false);return w?{instance:w.instance,next:"/wizard/next/"+w.instance.id}:{error:"wizard not found"}},
 "next/:id":async(e,a,u)=>{let r=await load(e,"wizard:"+a.id);if(!r)return{error:"not found"};const ran=r.steps[r.step]||null;if(ran){await runAgent(e,ran,u);r.history.push({step:r.step,agent:ran,driver:AGENTS[ran],status:"done",at:now()});r.step++;if(r.step>=r.steps.length)r.status="done";await save(e,"wizard:"+r.id,r)}return{ran,instance:r}}}},
{name:"autofix",driver:"vm-resurrect",actions:{
 "run":async(e,a,u)=>{let p=await put(e,"council",uid("prop"),{topic:"autofix heal",status:"open",votes:{},created:now()});await decide(e,await vote(e,p,false));const w=p.decision==="APPROVED"?await wizard(e,"heal",u,true):null,v=await all(e);return{autofix:await put(e,"autofix",uid("fix"),{decision:p.decision,yes:p.yes,wizard:w?.instance,metrics:{living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},status:w?.instance.status==="done"?"FIXED":"BLOCKED",at:now()})}}}},
{name:"federation",driver:"vm-cell",actions:{
 "status":async e=>{const l=await all(e),pv=(await peer(e,"/vms"))?.vms;return{cells:[{cell:"sg-living",vms:12,ticks:Object.values(l).reduce((s,x)=>s+x.ticks,0)},{cell:"sg-02",vms:pv?12:0,ticks:pv?Object.values(pv).reduce((s,x)=>s+x.ticks,0):0}],total_seats:24}},
 "vote/:topic":async e=>{const l=await all(e),pv=(await peer(e,"/vms"))?.vms,yes=names.filter(n=>l[n].ticks>0).length+(pv?names.filter(n=>pv[n]?.ticks>0).length:0);return{federation:await put(e,"federation",uid("fed"),{topic:arguments,yes,seats:24,quorum:"13/24",decision:yes>=13?"APPROVED":"BLOCKED",at:now()})}}}},
{name:"tenant",driver:"vm-identity",actions:{
 "create/:id/:plan":async(e,a)=>({tenant:await put(e,"tenant",a.id,{tenant:a.id,plan:a.plan,status:"active",created:now()})}),
 "list":async e=>({tenants:await load(e,"tenant:index")||[]}),
 "put/:id/:key/:value":async(e,a)=>{if(!await load(e,"tenant:"+a.id))return{error:"tenant not found"};const r={tenant:a.id,key:a.key,value:a.value,version:((await load(e,"tobj:"+a.id+":"+a.key))?.version||0)+1,updated:now()};await save(e,"tobj:"+a.id+":"+a.key,r);await idx(e,"tidx:"+a.id,a.key);return{object:r}},
 "get/:id/:key":async(e,a)=>({object:await load(e,"tobj:"+a.id+":"+a.key)})}},
{name:"gateway",driver:"vm-shield",actions:{
 "key/create/:app":async(e,a)=>{const key="sgk-"+Math.random().toString(36).slice(2,14),r={name:a.app,key,status:"active",limit_per_min:60,created:now()};await save(e,"gwkey:"+key,r);await idx(e,"gateway:index",a.app);return{api_key:r}},
 "ping/:key":async(e,a)=>{const r=await load(e,"gwkey:"+a.key);if(!r)return{error:"invalid key"};const b="gwrate:"+a.key+":"+Math.floor(Date.now()/60000),c=(await load(e,b)||0)+1;await save(e,b,c);return{app:r.name,count:c,limit:60,decision:c<=60?"allow":"rate-limited"}},
 "list":async e=>({apps:await load(e,"gateway:index")||[]})}},
{name:"event",driver:"vm-cell",actions:{
 "publish/:topic/:payload":async(e,a,u)=>{const ev=await put(e,"event",uid("ev"),{topic:a.topic,payload:a.payload,at:now()}),agent={heal:"slo-agent",sale:"sales-agent",backup:"backup-agent",audit:"audit-agent"}[a.topic];return{event:ev,reacted_agent:agent||null,reaction:agent?(await runAgent(e,agent,u)).run.id:null}},
 "list":async e=>list(e,"event")}},
{name:"memory",driver:"vm-mind",actions:{
 "store/:text":async(e,a)=>({memory:await put(e,"memory",uid("mem"),{kind:"note",text:a.text.replaceAll("-"," "),at:now()})}),
 "recall":async e=>list(e,"memory",20)}},
{name:"schedule",driver:"vm-pulse",actions:{
 "create/:agent/:every":async(e,a)=>({schedule:await put(e,"schedule",uid("sch"),{agent:a.agent,every:a.every,status:"active",runs:0,created:now()})}),
 "list":async e=>list(e,"schedule"),
 "run-due":async(e,a,u)=>{const s=await list(e,"schedule",20),out=[];for(const j of s.items)if(j?.status==="active"){await runAgent(e,j.agent,u);j.runs++;j.last_run=now();await save(e,"schedule:"+j.id,j);out.push(j.agent)}return{ran:out}}}},
{name:"webhook",driver:"vm-cell",actions:{
 "register/:app/:url":async(e,a)=>({webhook:await put(e,"webhook",a.app,{app:a.app,url:a.url,status:"active",created:now()})}),
 "fire/:app/:msg":async(e,a)=>{const w=await load(e,"webhook:"+a.app);if(!w)return{error:"webhook not found"};let sent=false;try{await fetch(w.url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({from:"SG-OS",app:a.app,msg:a.msg,at:now()})});sent=true}catch{}return{app:a.app,sent,msg:a.msg}},
 "list":async e=>({webhooks:await load(e,"webhook:index")||[]})}},
{name:"search",driver:"vm-mind",actions:{
 "q/:word":async e=>{return{}}, // bound below with arg
 }},
{name:"billing",driver:"vm-commerce",actions:{
 "upgrade/:tenant/:plan":async(e,a)=>{const t=await load(e,"tenant:"+a.tenant);if(!t)return{error:"tenant not found"};t.plan=a.plan;await save(e,"tenant:"+a.tenant,t);return{invoice:await put(e,"billing",uid("bill"),{tenant:a.tenant,plan:a.plan,amount_usd:a.plan==="pro"?29:a.plan==="enterprise"?99:0,status:"pending",at:now()})}},
 "usage/:tenant":async(e,a)=>({tenant:a.tenant,plan:(await load(e,"tenant:"+a.tenant))?.plan||"none",objects:(await load(e,"tidx:"+a.tenant)||[]).length}),
 "list":async e=>list(e,"billing")}},
{name:"commerce",driver:"vm-commerce",actions:{
 "checkout/:product/:buyer":async(e,a)=>({invoice:await put(e,"order",uid("ord"),{product:a.product,buyer:a.buyer,amount_usd:10,status:"pending_payment",created:now()})}),
 "pay/:id":async(e,a)=>{const r=await load(e,"order:"+a.id);if(!r)return{error:"not found"};r.status="paid";r.paid=now();await save(e,"order:"+r.id,r);return{invoice:r}},
 "ledger":async e=>{const l=await list(e,"order",20);return{revenue_usd:l.items.filter(x=>x?.status==="paid").reduce((s,x)=>s+x.amount_usd,0),orders:l.items}}}},
{name:"obj",driver:"vm-data",actions:{
 "put/:bucket/:key/:value":async(e,a)=>{const r={bucket:a.bucket,key:a.key,value:a.value,version:((await load(e,"obj:"+a.bucket+":"+a.key))?.version||0)+1,updated:now()};await save(e,"obj:"+a.bucket+":"+a.key,r);await idx(e,"objidx:"+a.bucket,a.key);return{object:r}},
 "get/:bucket/:key":async(e,a)=>({object:await load(e,"obj:"+a.bucket+":"+a.key)}),
 "list/:bucket":async(e,a)=>({bucket:a.bucket,keys:await load(e,"objidx:"+a.bucket)||[]})}},
{name:"db",driver:"vm-data",actions:{
 "put/:table/:id/:value":async(e,a)=>{const r={table:a.table,id:a.id,value:a.value,version:((await load(e,"db:"+a.table+":"+a.id))?.version||0)+1};await save(e,"db:"+a.table+":"+a.id,r);await idx(e,"dbidx:"+a.table,a.id);return{record:r}},
 "get/:table/:id":async(e,a)=>({record:await load(e,"db:"+a.table+":"+a.id)}),
 "list/:table":async(e,a)=>{const i=await load(e,"dbidx:"+a.table)||[],o=[];for(const x of i)o.push(await load(e,"db:"+a.table+":"+x));return{records:o}}}},
{name:"identity",driver:"vm-identity",actions:{
 "create/:user/:role":async(e,a)=>({identity:await put(e,"user",a.user,{user:a.user,role:a.role,status:"active"})}),
 "list":async e=>({users:await load(e,"user:index")||[]})}},
{name:"queue",driver:"vm-pulse",actions:{
 "enqueue/:topic/:payload":async(e,a)=>({job:await put(e,"queue",uid("job"),{topic:a.topic,payload:a.payload,status:"pending",attempts:0})}),
 "list":async e=>({jobs:(await list(e,"queue",20)).items})}},
{name:"audit",driver:"vm-shield",actions:{
 "record/:event":async(e,a)=>({audit:await put(e,"audit",uid("tr"),{event:a.event,at:now()})}),
 "list":async e=>({traces:(await list(e,"audit",20)).items})}},
{name:"sovereign",driver:"vm-capsule",actions:{
 "export":async e=>({capsule:{os:"SG-OS",runtime:V,peer_health:await peer(e,"/health"),vms:await all(e),exported:now()}})}},
// fix arg-bound actions cleanly
];
MACHINES.find(m=>m.name==="federation").actions["vote/:topic"]=async(e,a)=>{const l=await all(e),pv=(await peer(e,"/vms"))?.vms,yes=names.filter(n=>l[n].ticks>0).length+(pv?names.filter(n=>pv[n]?.ticks>0).length:0);return{federation:await put(e,"federation",uid("fed"),{topic:a.topic,yes,seats:24,quorum:"13/24",decision:yes>=13?"APPROVED":"BLOCKED",local_ticks:Object.values(l).reduce((s,x)=>s+x.ticks,0),peer_ticks:pv?Object.values(pv).reduce((s,x)=>s+x.ticks,0):0,at:now()})}};
MACHINES.find(m=>m.name==="search").actions["q/:word"]=async(e,a)=>{const out=[];for(const c of["memory","event","council","autofix"]){const l=await list(e,c,20);for(const x of l.items)if(x&&JSON.stringify(x).toLowerCase().includes(a.word.toLowerCase()))out.push({collection:c,item:x})}return{word:a.word,found:out.length,results:out.slice(0,10)}};
// 5) ROUTE COMPILER: definitions -> routes automatically
function compile(){const out=[];for(const m of MACHINES)for(const[pat,fn]of Object.entries(m.actions)){const keys=[],re=new RegExp("^/"+m.name+"/"+pat.replace(/:(\w+)/g,(_,k)=>{keys.push(k);return"([^/]+)"})+"$");out.push([re,async(e,match,u)=>{const a={};keys.forEach((k,i)=>a[k]=decodeURIComponent(match[i+1]));const r=await fn(e,a,u);return{ok:!r?.error,layer:"machine:"+m.name,driver:m.driver,seat:seat(m.driver),...r}}])}return out}
const CORE=[
[/^\/health$/,async e=>({ok:true,runtime:V,vms:12,kv:!!e.SG_KV,machines:MACHINES.length})],
[/^\/ready$/,async e=>({ready:true,runtime:V,kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER})],
[/^\/vms$/,async e=>({vms:await all(e)})],
[/^\/(status)?$/,async e=>({os:"SG-OS",version:66,runtime:V,ok:true,machines:MACHINES.map(m=>m.name),virtual_machines:await all(e)})],
[/^\/matrix$/,async e=>{const v=await all(e);return{ok:true,matrix:names.map(n=>({driver:n,seat:seat(n),agent:DRIVERS[n][1],machines:MACHINES.filter(m=>m.driver===n).map(m=>m.name),ticks:v[n].ticks,actual:"living"}))}}],
[/^\/metrics$/,async e=>{const v=await all(e),c={};for(const m of MACHINES)c[m.name]=(await load(e,m.name+":index")||[]).length;return{ok:true,runtime:V,vms:{total:12,living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},machines:c,at:now()}}],
[/^\/vm\/vm-mind\/ask$/,async(e,a,u)=>({machine:"vm-mind",seat:"Oracle",answer:await ai(e,u.searchParams.get("q")||"who are you")})],
[/^\/vm\/([a-z-]+)(\/tick)?$/,async(e,a)=>DRIVERS[a[1]]?(a[2]?tick(e,a[1]):{ok:true,...await vm(e,a[1])}):{error:"driver not found"}]];
const R=[...CORE,...compile()];
export default{async fetch(req,e){const u=new URL(req.url),p=decodeURIComponent(u.pathname);try{
 if(p==="/console")return new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>SG Council Room</title><style>body{font-family:system-ui;background:#0b1020;color:#e8ecff;margin:0}header{padding:20px;background:#121a33;display:flex;justify-content:space-between}main{padding:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#161f3d;border:1px solid #2a3766;border-radius:14px;padding:14px}.ok{color:#37e08b}a.btn,button{background:#2f6bff;color:#fff;border:0;padding:10px 14px;border-radius:10px;text-decoration:none;display:inline-block;margin:2px}input{padding:10px;border-radius:10px;width:60%}pre{white-space:pre-wrap;background:#0f1730;padding:12px;border-radius:12px}</style><header><b>SG COUNCIL ROOM v66</b><span id=h></span></header><main><div class=grid id=v></div><h3>Operations</h3><a class=btn href=/autofix/run>Self-Fix</a><a class=btn href=/federation/status>Federation</a><a class=btn href=/memory/recall>Memory</a><a class=btn href=/search/q/engine>Search</a><a class=btn href=/billing/list>Billing</a><a class=btn href=/matrix>Matrix</a><a class=btn href=/metrics>Metrics</a><h3>Oracle</h3><input id=q value='who are you'> <button onclick=ask()>Ask</button><pre id=o></pre></main><script>async function L(){let x=await(await fetch('/health')).json();h.innerHTML='<span class=ok>LIVE</span> '+x.runtime+' machines '+x.machines;let d=await(await fetch('/vms')).json();v.innerHTML=Object.values(d.vms).map(m=>'<div class=card><b>'+m.name+'</b> - '+m.seat+'<br><span class=ok>'+m.actual+'</span> ticks '+m.ticks+'<br>'+m.role+'</div>').join('')}L();setInterval(L,30000);async function ask(){o.textContent='thinking...';o.textContent=(await(await fetch('/vm/vm-mind/ask?q='+encodeURIComponent(q.value))).json()).answer}</script>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 for(const[re,fn]of R){const m=p.match(re);if(m)return json(await fn(e,m,u))}
 return json({error:"not found",path:p},404)}catch(x){return json({error:String(x)},500)}},
async scheduled(ev,e,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(e,n)})())}};
