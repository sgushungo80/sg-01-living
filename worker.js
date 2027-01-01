// SG-OS v63 ENGINE — machines as data, one engine runs all
// Council Agents Wizards SelfFix Federation Tenants Gateway Events Memory Scheduler
const V="SG v63 ENGINE SIMPLIFIED",started=Date.now();
const DRIVERS={"vm-data":["Keeper","backup-agent","store backup"],"vm-identity":["Judge","key-agent","owner keys"],"vm-gate":["Gatekeeper","policy-agent","allow block"],"vm-observe":["Watcher","slo-agent","health slo"],"vm-shield":["Guardian","audit-agent","security audit"],"vm-resurrect":["Phoenix","peer-agent","peer recovery"],"vm-shell":["Builder","exec-agent","commands exec"],"vm-commerce":["Merchant","sales-agent","orders payments"],"vm-capsule":["Archivist","export-agent","export import"],"vm-cell":["Router","route-agent","cell routing"],"vm-mind":["Oracle","think-agent","ai decisions"],"vm-pulse":["Heart","cron-agent","heartbeat cron"]};
const names=Object.keys(DRIVERS),seat=n=>DRIVERS[n][0],role=n=>DRIVERS[n][2];
const AGENTS=Object.fromEntries(names.map(n=>[DRIVERS[n][1],n]));
const WIZARDS={heal:["slo-agent","audit-agent","peer-agent","cron-agent"],deploy:["policy-agent","exec-agent","slo-agent"],sell:["sales-agent","key-agent","export-agent"],recover:["backup-agent","peer-agent","export-agent","cron-agent"],decide:["think-agent","policy-agent","audit-agent"]};
const STD="SG-ENTERPRISE-v1",now=()=>new Date().toISOString(),uid=p=>p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
// kernel: generic collection machine (create/get/list/index for ANY machine)
const json=(x,s=200)=>new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function load(e,k){try{const v=await e.SG_KV?.get(k);return v?JSON.parse(v):null}catch{return null}}
async function save(e,k,v){try{await e.SG_KV?.put(k,JSON.stringify(v));return true}catch{return false}}
async function idx(e,k,id){const i=await load(e,k)||[];if(!i.includes(id))i.unshift(id);await save(e,k,i.slice(0,100))}
async function put(e,coll,id,rec){rec={id,...rec,standard:STD};await save(e,coll+":"+id,rec);await idx(e,coll+":index",id);return rec}
async function list(e,coll,n=10){const i=await load(e,coll+":index")||[],o=[];for(const id of i.slice(0,n))o.push(await load(e,coll+":"+id));return{count:i.length,items:o}}
const seg=p=>p.split("/").filter(Boolean).map(decodeURIComponent);
async function vm(e,n){const s=await load(e,"vm:"+n)||{};return{name:n,seat:seat(n),agent:DRIVERS[n][1],role:role(n),actual:"living",cell:"sg-living",peer:"sg-02",ticks:s.ticks||0,last_tick:s.last_tick||null,state:"ready"}}
async function all(e){const o={};for(const n of names)o[n]=await vm(e,n);return o}
async function tick(e,n){const s=await load(e,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=now();await save(e,"vm:"+n,s);return vm(e,n)}
async function ai(e,q){try{if(e.AI)return (await e.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:"You are Oracle, AI seat of SG Council in SG-OS, 12 living drivers, cell sg-living peer sg-02. Never say Llama."},{role:"user",content:q}]})).response||""}catch(x){return "AI error: "+x}return "AI not bound"}
// generic agent executor: special jobs table, default = tick driver
const JOBS={"backup-agent":async e=>{await save(e,"backup:latest",{at:now(),vms:await all(e)});return{saved:true}},"audit-agent":async e=>({audit:"pass",kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER}),"think-agent":async(e,u)=>({answer:await ai(e,u.searchParams.get("q")||"status")}),"export-agent":async()=>({exported:true,runtime:V}),"sales-agent":async()=>({ledger:"/commerce/ledger"})};
async function runAgent(e,name,u){const driver=AGENTS[name];if(!driver)return{error:"agent not found",agents:Object.keys(AGENTS)};
 const result=JOBS[name]?await JOBS[name](e,u):await tick(e,driver);
 return{ok:true,layer:"agents",run:await put(e,"agentrun",uid("run"),{agent:name,driver,seat:seat(driver),status:"done",result,at:now()})}}
async function councilVote(e,r,useAI){const v=await all(e);let o=useAI?await ai(e,"Proposal "+r.topic+" ticks "+names.map(n=>n+"="+v[n].ticks).join(",")+" verdict approve/block short"):"";
 for(const n of names)r.votes[n]={seat:seat(n),vote:v[n].ticks>0?"approve":"abstain",reason:role(n)+" ticks "+v[n].ticks,...(n==="vm-mind"&&o?{ai_reason:o.slice(0,500)}:{})};
 r.status="voted";r.ai_seats=!!useAI;await save(e,"council:"+r.id,r);return r}
async function wizardRun(e,name,u,auto){if(!WIZARDS[name])return null;let r=await put(e,"wizard",uid("wiz"),{wizard:name,steps:WIZARDS[name],step:0,status:"running",history:[],created:now()});
 const step=async()=>{if(r.step>=r.steps.length){r.status="done"}else{const a=r.steps[r.step];await runAgent(e,a,u);r.history.push({step:r.step,agent:a,driver:AGENTS[a],status:"done",at:now()});r.step++;if(r.step>=r.steps.length)r.status="done"}await save(e,"wizard:"+r.id,r);return r};
 if(auto)while(r.status!=="done")await step();return{instance:r,step}}
// ROUTE TABLE: pattern -> machine handler. Add machine = add 1 line.
const R=[
[/^\/health$/,async e=>({ok:true,runtime:V,vms:12,kv:!!e.SG_KV})],
[/^\/ready$/,async e=>({ready:true,runtime:V,kv:!!e.SG_KV,ai:!!e.AI,peer:!!e.SG_PEER})],
[/^\/vms$/,async e=>({vms:await all(e)})],
[/^\/(status)?$/,async e=>({os:"SG-OS",version:63,runtime:V,ok:true,virtual_machines:await all(e)})],
[/^\/matrix$/,async e=>{const v=await all(e);return{ok:true,runtime:V,matrix:names.map(n=>({driver:n,seat:seat(n),agent:DRIVERS[n][1],wizards:Object.entries(WIZARDS).filter(([,s])=>s.includes(DRIVERS[n][1])).map(([w])=>w),ticks:v[n].ticks,actual:"living"}))}}],
[/^\/metrics$/,async e=>{const v=await all(e),c={};for(const k of["council","agentrun","wizard","autofix","tenant","gateway","event","memory","schedule"])c[k]=(await load(e,k+":index")||[]).length;return{ok:true,runtime:V,vms:{total:12,living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},machines:c,slo_target:99.9,at:now()}}],
[/^\/vm\/vm-mind\/ask$/,async(e,a,u)=>({machine:"vm-mind",seat:"Oracle",answer:await ai(e,u.searchParams.get("q")||"who are you")})],
[/^\/vm\/([a-z-]+)(\/tick)?$/,async(e,a)=>DRIVERS[a[1]]?(a[2]?tick(e,a[1]):{ok:true,...await vm(e,a[1])}):{error:"driver not found"}],
// council
[/^\/council\/seats$/,async()=>({ok:true,council:names.map(n=>({driver:n,seat:seat(n),role:role(n)}))})],
[/^\/council\/propose\/(.+)$/,async(e,a)=>({ok:true,proposal:await put(e,"council",uid("prop"),{topic:a[1].replaceAll("-"," "),status:"open",votes:{},created:now()})})],
[/^\/council\/vote\/([\w-]+)$/,async(e,a,u)=>{const r=await load(e,"council:"+a[1]);return r?{ok:true,proposal:await councilVote(e,r,u.searchParams.get("ai")==="1")}:{error:"not found"}}],
[/^\/council\/decide\/([\w-]+)$/,async(e,a)=>{const r=await load(e,"council:"+a[1]);if(!r)return{error:"not found"};r.yes=Object.values(r.votes).filter(x=>x.vote==="approve").length;r.quorum="7/12";r.decision=r.yes>=7?"APPROVED":"BLOCKED";r.status="decided";await save(e,"council:"+r.id,r);await put(e,"memory",uid("mem"),{kind:"decision",text:r.topic+" "+r.decision+" "+r.yes+"/12",at:now()});return{ok:true,machine:"vm-gate",proposal:r}}],
[/^\/council\/list$/,async e=>({ok:true,...await list(e,"council")})],
// agents + wizards + autofix
[/^\/agents\/list$/,async()=>({ok:true,agents:Object.entries(AGENTS).map(([agent,driver])=>({agent,driver,seat:seat(driver)}))})],
[/^\/agents\/run\/([\w-]+)$/,async(e,a,u)=>runAgent(e,a[1],u)],
[/^\/agents\/runs$/,async e=>({ok:true,...await list(e,"agentrun")})],
[/^\/wizard\/list$/,async()=>({ok:true,wizards:WIZARDS})],
[/^\/wizard\/start\/(\w+)$/,async(e,a,u)=>{const w=await wizardRun(e,a[1],u,false);return w?{ok:true,instance:w.instance,next:"/wizard/next/"+w.instance.id}:{error:"wizard not found"}}],
[/^\/wizard\/next\/([\w-]+)$/,async(e,a,u)=>{let r=await load(e,"wizard:"+a[1]);if(!r)return{error:"not found"};const ran=r.steps[r.step]||null;if(ran){await runAgent(e,ran,u);r.history.push({step:r.step,agent:ran,driver:AGENTS[ran],status:"done",at:now()});r.step++;if(r.step>=r.steps.length)r.status="done";await save(e,"wizard:"+r.id,r)}return{ok:true,ran,instance:r}}],
[/^\/autofix\/run$/,async(e,a,u)=>{let p=await put(e,"council",uid("prop"),{topic:"autofix heal",status:"open",votes:{},created:now()});await councilVote(e,p,false);p.yes=Object.values(p.votes).filter(x=>x.vote==="approve").length;p.decision=p.yes>=7?"APPROVED":"BLOCKED";p.status="decided";await save(e,"council:"+p.id,p);const w=p.decision==="APPROVED"?await wizardRun(e,"heal",u,true):null;const v=await all(e);return{ok:true,autofix:await put(e,"autofix",uid("fix"),{decision:p.decision,yes:p.yes,wizard:w?.instance,metrics:{living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},status:w?.instance.status==="done"?"FIXED":"BLOCKED",at:now()})}}],
// federation / tenants / gateway
[/^\/federation\/(status|vote\/(.+))$/,async(e,a)=>{let peer=null,pv=null;try{if(e.SG_PEER){peer=await(await e.SG_PEER.fetch("https://sg-02/health")).json();pv=(await(await e.SG_PEER.fetch("https://sg-02/vms")).json()).vms}}catch(x){peer={error:String(x)}}const l=await all(e),lt=Object.values(l).reduce((s,x)=>s+x.ticks,0),pt=pv?Object.values(pv).reduce((s,x)=>s+x.ticks,0):0;
 if(a[1]==="status")return{ok:true,layer:"federation",cells:[{cell:"sg-living",vms:12,ticks:lt},{cell:"sg-02",health:peer,vms:pv?12:0,ticks:pt}],total_seats:24};
 const yes=names.filter(n=>l[n].ticks>0).length+(pv?names.filter(n=>pv[n]?.ticks>0).length:0);return{ok:true,federation:await put(e,"federation",uid("fed"),{topic:a[2],yes,seats:24,quorum:"13/24",decision:yes>=13?"APPROVED":"BLOCKED",local_ticks:lt,peer_ticks:pt,at:now()})}}],
[/^\/tenant\/create\/([\w-]+)\/?(\w+)?$/,async(e,a)=>({ok:true,tenant:await put(e,"tenant",a[1],{tenant:a[1],plan:a[2]||"free",status:"active",created:now()})})],
[/^\/tenant\/list$/,async e=>({ok:true,tenants:await load(e,"tenant:index")||[]})],
[/^\/tenant\/put\/([\w-]+)\/([\w.-]+)\/(.+)$/,async(e,a)=>{if(!await load(e,"tenant:"+a[1]))return{error:"tenant not found"};const r={tenant:a[1],key:a[2],value:a[3],version:((await load(e,"tobj:"+a[1]+":"+a[2]))?.version||0)+1,updated:now()};await save(e,"tobj:"+a[1]+":"+a[2],r);await idx(e,"tidx:"+a[1],a[2]);return{ok:true,object:r}}],
[/^\/tenant\/get\/([\w-]+)\/([\w.-]+)$/,async(e,a)=>({ok:true,object:await load(e,"tobj:"+a[1]+":"+a[2])})],
[/^\/gateway\/key\/create\/([\w-]+)$/,async(e,a)=>{const key="sgk-"+Math.random().toString(36).slice(2,14),r={name:a[1],key,status:"active",limit_per_min:60,created:now()};await save(e,"gwkey:"+key,r);await idx(e,"gateway:index",a[1]);return{ok:true,machine:"vm-shield",api_key:r}}],
[/^\/gateway\/ping\/([\w-]+)$/,async(e,a)=>{const r=await load(e,"gwkey:"+a[1]);if(!r)return{ok:false,error:"invalid key",machine:"vm-gate"};const b="gwrate:"+a[1]+":"+Math.floor(Date.now()/60000),c=(await load(e,b)||0)+1;await save(e,b,c);return{ok:c<=60,machine:"vm-shield",app:r.name,count:c,limit:60,decision:c<=60?"allow":"rate-limited"}}],
[/^\/gateway\/list$/,async e=>({ok:true,apps:await load(e,"gateway:index")||[]})],
// v61 events / v62 memory / v63 scheduler (free with engine)
[/^\/event\/publish\/([\w-]+)\/(.+)$/,async(e,a,u)=>{const ev=await put(e,"event",uid("ev"),{topic:a[1],payload:a[2],at:now()});const subs={"heal":"slo-agent","sale":"sales-agent","backup":"backup-agent","audit":"audit-agent"};const agent=subs[a[1]];let reaction=null;if(agent)reaction=(await runAgent(e,agent,u)).run.id;return{ok:true,layer:"v61-events",event:ev,reacted_agent:agent||null,reaction}}],
[/^\/event\/list$/,async e=>({ok:true,...await list(e,"event")})],
[/^\/memory\/store\/(.+)$/,async(e,a)=>({ok:true,layer:"v62-memory",memory:await put(e,"memory",uid("mem"),{kind:"note",text:a[1].replaceAll("-"," "),at:now()})})],
[/^\/memory\/recall$/,async e=>({ok:true,layer:"v62-memory",...await list(e,"memory",20)})],
[/^\/schedule\/create\/([\w-]+)\/(\w+)$/,async(e,a)=>({ok:true,layer:"v63-scheduler",schedule:await put(e,"schedule",uid("sch"),{agent:a[1],every:a[2],status:"active",created:now(),runs:0})})],
[/^\/schedule\/list$/,async e=>({ok:true,...await list(e,"schedule")})],
[/^\/schedule\/run-due$/,async(e,a,u)=>{const s=await list(e,"schedule",20),out=[];for(const j of s.items){if(j?.status==="active"){await runAgent(e,j.agent,u);j.runs++;j.last_run=now();await save(e,"schedule:"+j.id,j);out.push(j.agent)}}return{ok:true,layer:"v63-scheduler",ran:out}}],
// commerce / obj / db / identity / queue / audit: generic collections
[/^\/commerce\/checkout\/([\w-]+)\/([\w-]+)$/,async(e,a)=>({ok:true,invoice:await put(e,"order",uid("ord"),{product:a[1],buyer:a[2],amount_usd:10,status:"pending_payment",created:now()})})],
[/^\/commerce\/pay\/([\w-]+)$/,async(e,a)=>{const r=await load(e,"order:"+a[1]);if(!r)return{error:"not found"};r.status="paid";r.paid=now();await save(e,"order:"+r.id,r);return{ok:true,invoice:r}}],
[/^\/commerce\/ledger$/,async e=>{const l=await list(e,"order",20);return{ok:true,revenue_usd:l.items.filter(x=>x?.status==="paid").reduce((s,x)=>s+x.amount_usd,0),orders:l.items}}],
[/^\/obj\/put\/([\w-]+)\/([\w.-]+)\/(.+)$/,async(e,a)=>{const r={bucket:a[1],key:a[2],value:a[3],version:((await load(e,"obj:"+a[1]+":"+a[2]))?.version||0)+1,updated:now()};await save(e,"obj:"+a[1]+":"+a[2],r);await idx(e,"objidx:"+a[1],a[2]);return{ok:true,object:r}}],
[/^\/obj\/get\/([\w-]+)\/([\w.-]+)$/,async(e,a)=>({ok:true,object:await load(e,"obj:"+a[1]+":"+a[2])})],
[/^\/obj\/list\/([\w-]+)$/,async(e,a)=>({ok:true,bucket:a[1],keys:await load(e,"objidx:"+a[1])||[]})],
[/^\/db\/put\/(\w+)\/([\w-]+)\/(.+)$/,async(e,a)=>{const r={table:a[1],id:a[2],value:a[3],version:((await load(e,"db:"+a[1]+":"+a[2]))?.version||0)+1};await save(e,"db:"+a[1]+":"+a[2],r);await idx(e,"dbidx:"+a[1],a[2]);return{record:r}}],
[/^\/db\/get\/(\w+)\/([\w-]+)$/,async(e,a)=>({record:await load(e,"db:"+a[1]+":"+a[2])})],
[/^\/db\/list\/(\w+)$/,async(e,a)=>{const i=await load(e,"dbidx:"+a[1])||[],o=[];for(const x of i)o.push(await load(e,"db:"+a[1]+":"+x));return{records:o}}],
[/^\/identity\/create\/([\w-]+)\/?(\w+)?$/,async(e,a)=>({identity:await put(e,"user",a[1],{user:a[1],role:a[2]||"viewer",status:"active"})})],
[/^\/identity\/list$/,async e=>({users:await load(e,"user:index")||[]})],
[/^\/queue\/enqueue\/(\w+)\/(.+)$/,async(e,a)=>({job:await put(e,"queue",uid("job"),{topic:a[1],payload:a[2],status:"pending",attempts:0})})],
[/^\/queue\/list$/,async e=>({jobs:(await list(e,"queue",20)).items})],
[/^\/audit\/record\/([\w-]+)$/,async(e,a)=>({audit:await put(e,"audit",uid("tr"),{event:a[1],at:now()})})],
[/^\/audit\/list$/,async e=>({traces:(await list(e,"audit",20)).items})],
[/^\/sovereign\/export$/,async e=>{let peer=null;try{if(e.SG_PEER)peer=await(await e.SG_PEER.fetch("https://sg-02/health")).json()}catch(x){peer={error:String(x)}}return{ok:true,capsule:{os:"SG-OS",runtime:V,peer_health:peer,vms:await all(e),exported:now()}}}],
];
export default{async fetch(req,e){const u=new URL(req.url),p=decodeURIComponent(u.pathname);try{
 if(p==="/console")return new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>SG Council Room</title><style>body{font-family:system-ui;background:#0b1020;color:#e8ecff;margin:0}header{padding:20px;background:#121a33;display:flex;justify-content:space-between}main{padding:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#161f3d;border:1px solid #2a3766;border-radius:14px;padding:14px}.ok{color:#37e08b}a.btn,button{background:#2f6bff;color:#fff;border:0;padding:10px 14px;border-radius:10px;text-decoration:none;display:inline-block;margin:2px}input{padding:10px;border-radius:10px;width:60%}pre{white-space:pre-wrap;background:#0f1730;padding:12px;border-radius:12px}</style><header><b>SG COUNCIL ROOM</b><span id=h></span></header><main><div class=grid id=v></div><h3>Operations</h3><a class=btn href=/autofix/run>Self-Fix</a><a class=btn href=/federation/status>Federation</a><a class=btn href=/memory/recall>Memory</a><a class=btn href=/event/list>Events</a><a class=btn href=/schedule/list>Scheduler</a><a class=btn href=/matrix>Matrix</a><a class=btn href=/metrics>Metrics</a><h3>Oracle</h3><input id=q value='who are you'> <button onclick=ask()>Ask</button><pre id=o></pre></main><script>async function L(){let x=await(await fetch('/health')).json();h.innerHTML='<span class=ok>LIVE</span> '+x.runtime;let d=await(await fetch('/vms')).json();v.innerHTML=Object.values(d.vms).map(m=>'<div class=card><b>'+m.name+'</b> - '+m.seat+'<br><span class=ok>'+m.actual+'</span> ticks '+m.ticks+'<br>'+m.role+'</div>').join('')}L();setInterval(L,30000);async function ask(){o.textContent='thinking...';o.textContent=(await(await fetch('/vm/vm-mind/ask?q='+encodeURIComponent(q.value))).json()).answer}</script>`,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 for(const[re,fn]of R){const m=p.match(re);if(m)return json(await fn(e,m,u))}
 return json({error:"not found",path:p},404)}catch(x){return json({error:String(x)},500)}},
async scheduled(ev,e,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(e,n)})())}};
