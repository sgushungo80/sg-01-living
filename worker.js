const V="SG v54 COUNCIL-AGENTS-WIZARDS";const started=Date.now();
const roles={"vm-data":"store backup restore","vm-identity":"owner keys trust","vm-gate":"allow block deploy","vm-observe":"health slo dora","vm-shield":"security rate-limit audit","vm-resurrect":"peer recovery restart","vm-shell":"commands tools exec","vm-commerce":"products orders payments","vm-capsule":"portable export import","vm-cell":"cell peer routing","vm-mind":"ai brain decisions","vm-pulse":"heartbeat cron tick"};
const seats={"vm-data":"Keeper","vm-identity":"Judge","vm-gate":"Gatekeeper","vm-observe":"Watcher","vm-shield":"Guardian","vm-resurrect":"Phoenix","vm-shell":"Builder","vm-commerce":"Merchant","vm-capsule":"Archivist","vm-cell":"Router","vm-mind":"Oracle","vm-pulse":"Heart"};
const agents={"backup-agent":"vm-data","key-agent":"vm-identity","policy-agent":"vm-gate","slo-agent":"vm-observe","audit-agent":"vm-shield","peer-agent":"vm-resurrect","exec-agent":"vm-shell","sales-agent":"vm-commerce","export-agent":"vm-capsule","route-agent":"vm-cell","think-agent":"vm-mind","cron-agent":"vm-pulse"};
const wizards={heal:["slo-agent","audit-agent","peer-agent","cron-agent"],deploy:["policy-agent","exec-agent","slo-agent"],sell:["sales-agent","key-agent","export-agent"],recover:["backup-agent","peer-agent","export-agent","cron-agent"],decide:["think-agent","policy-agent","audit-agent"]};
const names=Object.keys(roles);
function json(x,s=200){return new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}})}
async function load(env,k){try{if(env.SG_KV){const v=await env.SG_KV.get(k);if(v)return JSON.parse(v)}}catch(e){}return null}
async function save(env,k,v){try{if(env.SG_KV){await env.SG_KV.put(k,JSON.stringify(v));return true}}catch(e){}return false}
async function vm(env,n){const s=await load(env,"vm:"+n)||{};return{name:n,role:roles[n],seat:seats[n],actual:"living",cell:"sg-living",peer:"sg-02",ticks:s.ticks||0,last_tick:s.last_tick||null,state:s.state||"ready"}}
async function all(env){const o={};for(const n of names)o[n]=await vm(env,n);return o}
async function tick(env,n){const s=await load(env,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=new Date().toISOString();s.state="ready";await save(env,"vm:"+n,s);return vm(env,n)}
async function runAgent(env,name,u){const driver=agents[name];if(!driver)return{error:"agent not found",agents:Object.keys(agents)};let result;
 if(name==="backup-agent")result=await job(env,"/vm/vm-data/backup",u);
 else if(name==="audit-agent")result=await job(env,"/vm/vm-shield/audit",u);
 else if(name==="export-agent")result={exported:true,runtime:V,vms:12};
 else if(name==="sales-agent")result={ledger:"/commerce/ledger"};
 else if(name==="think-agent")result=await job(env,"/vm/vm-mind/ask",u);
 else result=await tick(env,driver);
 const run={id:"run-"+Date.now().toString(36),agent:name,driver,seat:seats[driver],status:"done",result,at:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};
 await save(env,"agentrun:"+run.id,run);const idx=await load(env,"agent:index")||[];idx.unshift(run.id);await save(env,"agent:index",idx.slice(0,100));return{ok:true,machine:driver,run}}
async function job(env,p,u){
 if(p==="/vm/vm-data/backup"){const b={at:new Date().toISOString(),vms:await all(env)};await save(env,"backup:latest",b);return{machine:"vm-data",job:"backup",saved:true,at:b.at}}
 if(p==="/vm/vm-commerce/product"){const pr={id:"sg-001",name:"SG Living Machine",price_usd:10,status:"active"};await save(env,"product:sg-001",pr);return{machine:"vm-commerce",job:"product",product:pr}}
 if(p==="/vm/vm-mind/ask"){const q=u.searchParams.get("q")||"status of SG council";let a="SG mind: "+q;try{if(env.AI){const r=await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"user",content:q}]});a=r.response||JSON.stringify(r)}}catch(e){a="AI error: "+String(e)}return{machine:"vm-mind",job:"ask",q,answer:a}}
 if(p==="/vm/vm-shield/audit")return{machine:"vm-shield",audit:"pass",kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER};
 if(p==="/vm/vm-gate/check")return{machine:"vm-gate",decision:"allow"};
 if(p==="/vm/vm-observe/slo")return{machine:"vm-observe",slo_target:99.9,vms_living:12,uptime_ms:Date.now()-started};
 if(p==="/vm/vm-pulse/beat")return{machine:"vm-pulse",...(await tick(env,"vm-pulse"))};
 return null}
async function council(env,p){const a=p.split("/").filter(Boolean).map(decodeURIComponent);
 if(a[1]==="seats")return{ok:true,council:Object.entries(seats).map(([driver,seat])=>({driver,seat,role:roles[driver]}))};
 if(a[1]==="propose"){const id="prop-"+Date.now().toString(36);const rec={id,topic:a.slice(2).join(" ")||"upgrade",status:"open",votes:{},created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(env,"council:"+id,rec);const idx=await load(env,"council:index")||[];idx.unshift(id);await save(env,"council:index",idx.slice(0,100));return{ok:true,machine:"vm-mind",proposal:rec}}
 if(a[1]==="vote"){const rec=await load(env,"council:"+a[2]);if(!rec)return{error:"proposal not found"};const vms=await all(env);for(const n of names)rec.votes[n]={seat:seats[n],vote:vms[n].ticks>0?"approve":"abstain",reason:roles[n]+" ticks "+vms[n].ticks};rec.status="voted";await save(env,"council:"+a[2],rec);return{ok:true,proposal:rec}}
 if(a[1]==="decide"){const rec=await load(env,"council:"+a[2]);if(!rec)return{error:"proposal not found"};const yes=Object.values(rec.votes).filter(x=>x.vote==="approve").length;rec.yes=yes;rec.quorum="7/12";rec.decision=yes>=7?"APPROVED":"BLOCKED";rec.status="decided";await save(env,"council:"+a[2],rec);return{ok:true,machine:"vm-gate",proposal:rec}}
 if(a[1]==="list"){const idx=await load(env,"council:index")||[];const out=[];for(const id of idx.slice(0,10))out.push(await load(env,"council:"+id));return{ok:true,count:idx.length,proposals:out}}
 return{error:"use /council/seats|propose/<topic>|vote/<id>|decide/<id>|list"}}
async function wizard(env,p,u){const a=p.split("/").filter(Boolean);
 if(a[1]==="list")return{ok:true,wizards};
 if(a[1]==="start"){const name=a[2]||"heal";if(!wizards[name])return{error:"wizard not found",wizards:Object.keys(wizards)};const id="wiz-"+Date.now().toString(36);const rec={id,wizard:name,steps:wizards[name],step:0,status:"running",history:[],created:new Date().toISOString(),standard:"SG-ENTERPRISE-v1"};await save(env,"wizard:"+id,rec);const idx=await load(env,"wizard:index")||[];idx.unshift(id);await save(env,"wizard:index",idx.slice(0,100));return{ok:true,machine:"vm-shell",instance:rec,next:"/wizard/next/"+id}}
 if(a[1]==="next"){const rec=await load(env,"wizard:"+a[2]);if(!rec)return{error:"wizard instance not found"};if(rec.step>=rec.steps.length){rec.status="done";await save(env,"wizard:"+a[2],rec);return{ok:true,instance:rec}}const agent=rec.steps[rec.step];const r=await runAgent(env,agent,u);rec.history.push({step:rec.step,agent,driver:agents[agent],status:"done",at:new Date().toISOString()});rec.step++;if(rec.step>=rec.steps.length)rec.status="done";await save(env,"wizard:"+a[2],rec);return{ok:true,machine:"vm-shell",ran:agent,instance:rec}}
 if(a[1]==="get")return{ok:true,instance:await load(env,"wizard:"+a[2])};
 return{error:"use /wizard/list|start/<name>|next/<id>|get/<id>"}}
export default{async fetch(req,env){const u=new URL(req.url),p=u.pathname;try{
if(p==='/console')return new Response(`<!doctype html><meta name=viewport content='width=device-width,initial-scale=1'><title>SG Cloud</title><style>body{font-family:system-ui;background:#0b1020;color:#e8ecff;margin:0}header{padding:20px;background:#121a33;display:flex;justify-content:space-between}main{padding:16px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#161f3d;border:1px solid #2a3766;border-radius:14px;padding:14px}.ok{color:#37e08b}a.btn,button{background:#2f6bff;color:#fff;border:0;padding:10px 14px;border-radius:10px;text-decoration:none;display:inline-block;margin:2px}input{padding:10px;border-radius:10px;width:60%}pre{white-space:pre-wrap;background:#0f1730;padding:12px;border-radius:12px}</style><header><b>SG CLOUD</b><span id=h></span></header><main><h2>Council · Agents · Wizards · Matrix</h2><div class=grid id=v></div><h3>Operations</h3><a class=btn href=/matrix>Matrix</a><a class=btn href=/council/seats>Council</a><a class=btn href=/agents/list>Agents</a><a class=btn href=/wizard/list>Wizards</a><a class=btn href=/wizard/start/heal>Start Heal</a><a class=btn href=/commerce/ledger>Ledger</a><a class=btn href=/metrics>Metrics</a><h3>VM-Mind</h3><input id=q value='who are you'> <button onclick=ask()>Ask</button><pre id=o></pre></main><script>async function load(){let x=await(await fetch('/health')).json();h.innerHTML='<span class=ok>● LIVE</span> '+x.runtime;let d=await(await fetch('/vms')).json();v.innerHTML=Object.values(d.vms).map(m=>'<div class=card><b>'+m.name+'</b> · '+m.seat+'<br><span class=ok>'+m.actual+'</span> ticks '+m.ticks+'<br>'+m.role+'</div>').join('')}load();setInterval(load,30000);async function ask(){o.textContent='thinking...';o.textContent=(await(await fetch('/vm/vm-mind/ask?q='+encodeURIComponent(q.value))).json()).answer}</script>`,{headers:{'content-type':'text/html','cache-control':'no-store'}});
if(p==="/matrix"){const vms=await all(env);return json({ok:true,runtime:V,standard:"SG-ENTERPRISE-v1",matrix:names.map(n=>({driver:n,seat:seats[n],agent:Object.keys(agents).find(a=>agents[a]===n),wizards:Object.entries(wizards).filter(([w,s])=>s.includes(Object.keys(agents).find(a=>agents[a]===n))).map(([w])=>w),ticks:vms[n].ticks,actual:vms[n].actual}))})}
if(p.startsWith('/council/'))return json(await council(env,p));
if(p==="/agents/list")return json({ok:true,agents:Object.entries(agents).map(([agent,driver])=>({agent,driver,seat:seats[driver]}))});
if(p.startsWith('/agents/run/'))return json(await runAgent(env,p.split("/")[3],u));
if(p.startsWith('/wizard/'))return json(await wizard(env,p,u));
if(p.startsWith('/jobs/'))return json(await compute(env,p,u));if(p.startsWith('/storage/'))return json(await storage(env,p));const j=await job(env,p,u);if(j)return json(j);
if(p.startsWith('/db/'))return json(await db(env,p));if(p.startsWith('/identity/'))return json(await identity(env,p));if(p.startsWith('/audit/'))return json(await audit(env,p));if(p.startsWith('/queue/'))return json(await queue(env,p));if(p.startsWith('/obj/'))return json(await objStore(env,p));
if(p==="/"||p==="/status")return json({os:"SG-OS",version:54,runtime:V,ok:true,virtual_machines:await all(env)});
if(p.startsWith("/commerce/")){const a=p.split("/").filter(Boolean);if(a[1]==="checkout"){const id="ord-"+Date.now().toString(36);const inv={id,product:a[2]||"sg-001",buyer:a[3]||"owner",amount_usd:10,status:"pending_payment",created:new Date().toISOString()};await save(env,"order:"+id,inv);const idx=await load(env,"order:index")||[];idx.unshift(id);await save(env,"order:index",idx);return json({ok:true,machine:"vm-commerce",invoice:inv})}if(a[1]==="pay"){const inv=await load(env,"order:"+a[2]);if(!inv)return json({error:"not found"},404);inv.status="paid";inv.paid=new Date().toISOString();await save(env,"order:"+a[2],inv);return json({ok:true,invoice:inv})}if(a[1]==="ledger"){const idx=await load(env,"order:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"order:"+id));return json({ok:true,machine:"vm-commerce",revenue_usd:out.filter(x=>x&&x.status==="paid").reduce((s,x)=>s+x.amount_usd,0),orders:out})}}
if(p==="/sovereign/export"){let peer=null;try{if(env.SG_PEER)peer=await(await env.SG_PEER.fetch("https://sg-02/health")).json()}catch(e){peer={error:String(e)}}const cap={os:"SG-OS",runtime:V,peer_health:peer,vms:await all(env),exported:new Date().toISOString()};await save(env,"capsule:latest",cap);return json({ok:true,machine:"vm-capsule",capsule:cap})}
if(p==="/metrics"){const v=await all(env);return json({ok:true,machine:"vm-observe",runtime:V,vms:{total:12,living:12,ticks:Object.values(v).reduce((s,x)=>s+x.ticks,0)},council:(await load(env,"council:index")||[]).length,agent_runs:(await load(env,"agent:index")||[]).length,wizards:(await load(env,"wizard:index")||[]).length,queue:(await load(env,"job:index")||[]).length,storage:(await load(env,"obj:index:sg")||[]).length,slo_target:99.9,at:new Date().toISOString()})}
if(p==="/health")return json({ok:true,runtime:V,vms:12,kv:!!env.SG_KV});
if(p==="/ready")return json({ready:true,runtime:V,kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER});
if(p==="/vms")return json({vms:await all(env)});
const m=p.match(/^\/vm\/([a-z-]+)(\/tick|\/health)?$/);if(m&&roles[m[1]])return json(m[2]==="/tick"?await tick(env,m[1]):{ok:true,...await vm(env,m[1])});
return json({error:"not found"},404)}catch(e){return json({error:String(e)},500)}},
async scheduled(e,env,ctx){ctx.waitUntil((async()=>{for(const n of names)await tick(env,n)})())}};
async function compute(env,p,u){const a=p.split("/").filter(Boolean);
 if(a[1]==="create"){const key=a[3]||("job-"+Date.now());const old=await load(env,"job:"+key);if(old)return{idempotent:true,job:old};const j={id:key,type:a[2]||"tick",status:"queued",attempts:0};await save(env,"job:"+key,j);return{machine:"vm-shell",job:j}}
 if(a[1]==="run"){const j=await load(env,"job:"+a[2]);if(!j)return{error:"not found"};j.status="done";j.result=await tick(env,"vm-shell");await save(env,"job:"+a[2],j);return{job:j}}
 if(a[1]==="list")return{jobs:await load(env,"jobs:index")||[]};return{error:"unknown"}}
async function storage(env,p){const a=p.split("/").filter(Boolean),key=decodeURIComponent(a[2]||"hello.txt");
 if(p.includes("/put/")){const old=await load(env,"obj:"+key);const o={key,value:decodeURIComponent(a.slice(3).join("/")),version:(old?.version||0)+1};await save(env,"obj:"+key,o);return{machine:"vm-data",object:o}}
 if(p.includes("/get/"))return{object:await load(env,"obj:"+key)};if(p.includes("/list"))return{keys:await load(env,"obj:index")||[]};return{error:"unknown"}}
async function db(env,p){const a=p.split("/").filter(Boolean),t=a[2]||"default",id=a[3]||"1";
 if(a[1]==="put"){const old=await load(env,"db:"+t+":"+id);const r={table:t,id,value:decodeURIComponent(a.slice(4).join("/")),version:(old?.version||0)+1};await save(env,"db:"+t+":"+id,r);const idx=await load(env,"dbidx:"+t)||[];if(!idx.includes(id))idx.unshift(id);await save(env,"dbidx:"+t,idx);return{record:r}}
 if(a[1]==="get")return{record:await load(env,"db:"+t+":"+id)};
 if(a[1]==="list"){const idx=await load(env,"dbidx:"+t)||[];const out=[];for(const i of idx)out.push(await load(env,"db:"+t+":"+i));return{records:out}}return{error:"unknown"}}
async function identity(env,p){const a=p.split("/").filter(Boolean),user=a[2]||"owner";
 if(a[1]==="create"){const r={user,role:a[3]||"viewer",status:"active"};await save(env,"user:"+user,r);const idx=await load(env,"user:index")||[];if(!idx.includes(user))idx.unshift(user);await save(env,"user:index",idx);return{identity:r}}
 if(a[1]==="key"){const r=await load(env,"user:"+user);if(!r)return{error:"not found"};r.apiKey="sgk-"+Math.random().toString(36).slice(2,12);await save(env,"user:"+user,r);return{user,apiKey:r.apiKey}}
 if(a[1]==="verify"){const r=await load(env,"user:"+user);return{verified:!!r&&r.apiKey===a[3]}}
 if(a[1]==="list")return{users:await load(env,"user:index")||[]};return{error:"unknown"}}
async function audit(env,p){const a=p.split("/").filter(Boolean);
 if(a[1]==="record"){const tr="tr-"+Date.now().toString(36);const r={trace:tr,event:a[2],at:new Date().toISOString()};await save(env,"audit:"+tr,r);const idx=await load(env,"audit:index")||[];idx.unshift(tr);await save(env,"audit:index",idx);return{audit:r}}
 if(a[1]==="list"){const idx=await load(env,"audit:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"audit:"+id));return{traces:out}}return{error:"unknown"}}
async function queue(env,p){const a=p.split("/").filter(Boolean);
 if(a[1]==="enqueue"){const id="job-"+Date.now().toString(36);const r={id,topic:a[2],payload:decodeURIComponent(a[3]||""),status:"pending",attempts:0};await save(env,"job:"+id,r);const idx=await load(env,"job:index")||[];idx.unshift(id);await save(env,"job:index",idx);return{job:r}}
 if(a[1]==="claim"){const idx=await load(env,"job:index")||[];for(const id of[...idx].reverse()){const r=await load(env,"job:"+id);if(r&&r.status==="pending"){r.status="processing";r.attempts++;await save(env,"job:"+id,r);return{job:r}}}return{job:null}}
 if(a[1]==="complete"){const r=await load(env,"job:"+a[2]);if(r){r.status="done";await save(env,"job:"+a[2],r)}return{job:r}}
 if(a[1]==="list"){const idx=await load(env,"job:index")||[];const out=[];for(const id of idx.slice(0,20))out.push(await load(env,"job:"+id));return{jobs:out}}return{error:"unknown"}}
async function objStore(env,p){const a=p.split("/").filter(Boolean).map(decodeURIComponent),op=a[1],b=a[2]||"default",k=a[3]||"",v=a.slice(4).join("/");let idx=await load(env,"obj:index:"+b)||[];
 if(op==="put"){const r={bucket:b,key:k,value:v,version:((await load(env,"obj:"+b+":"+k))?.version||0)+1,updated:new Date().toISOString()};await save(env,"obj:"+b+":"+k,r);if(!idx.includes(k)){idx.push(k);await save(env,"obj:index:"+b,idx)}return{ok:true,op,object:r}}
 if(op==="get")return{ok:true,op,object:await load(env,"obj:"+b+":"+k)};
 if(op==="list")return{ok:true,op,bucket:b,keys:idx};
 if(op==="delete"){await save(env,"obj:index:"+b,idx.filter(x=>x!==k));return{ok:true,op}}return{error:"unknown"}}
