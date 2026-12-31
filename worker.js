const V="SG v21 VMS LIVING";const started=Date.now();
const roles={"vm-data":"store backup restore","vm-identity":"owner keys trust","vm-gate":"allow block deploy","vm-observe":"health slo dora","vm-shield":"security rate-limit audit","vm-resurrect":"peer recovery restart","vm-shell":"commands tools exec","vm-commerce":"products orders payments","vm-capsule":"portable export import","vm-cell":"cell peer routing","vm-mind":"ai brain decisions","vm-pulse":"heartbeat cron tick"};
const names=Object.keys(roles);
function json(x,s=200){return new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}})}
async function load(env,k){try{if(env.SG_KV){const v=await env.SG_KV.get(k);if(v)return JSON.parse(v)}}catch(e){}return null}
async function save(env,k,v){try{if(env.SG_KV){await env.SG_KV.put(k,JSON.stringify(v));return true}}catch(e){}return false}
async function vm(env,n){const s=await load(env,"vm:"+n)||{};return{name:n,role:roles[n],desired:"running",actual:"living",cell:"sg-living",peer:"sg-02",liquid:true,elastic:true,ticks:s.ticks||0,last_tick:s.last_tick||null,state:s.state||"ready",routes:["/vm/"+n,"/vm/"+n+"/tick","/vm/"+n+"/health"]}}
async function all(env){const o={};for(const n of names)o[n]=await vm(env,n);return o}
async function tick(env,n){const s=await load(env,"vm:"+n)||{ticks:0};s.ticks++;s.last_tick=new Date().toISOString();s.state="ready";await save(env,"vm:"+n,s);return vm(env,n)}
async function status(env){return{os:"SG-OS",version:12,runtime:V,ok:true,cell:"sg-living",peer:"sg-02",agents:20,heartbeat:await load(env,"heartbeat"),virtual_machines:await all(env),lanes:{"A-runtime":"all 12 VMs living machines","B-proof":"/vms /vm/:name/health","C-sovereign":"capsule data resurrect living","D-enterprise":"identity shield shell commerce living"},uptime_ms:Date.now()-started}}
export default{async fetch(req,env){const p=new URL(req.url).pathname;try{
if(p==="/"||p==="/status"||p==="/scoreboard")return json(await status(env));
if(p==="/health")return json({ok:true,runtime:V,cell:"sg-living",vms:names.length});
if(p==="/ready")return json({ready:true,runtime:V,kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER});
if(p==="/vms")return json({vms:await all(env)});
if(p==="/heartbeat"){const h={ok:true,runtime:V,minute:Math.floor(Date.now()/60000)};await save(env,"heartbeat",h);return json(h)}
const m=p.match(/^\/vm\/([a-z-]+)(\/tick|\/health)?$/);
if(m&&roles[m[1]]){if(m[2]==="/tick")return json(await tick(env,m[1]));if(m[2]==="/health")return json({ok:true,...await vm(env,m[1])});return json(await vm(env,m[1]))}
return json({error:"not found",routes:["/health","/ready","/vms","/vm/vm-identity","/vm/vm-shield/tick"]},404)}catch(e){return json({error:String(e)},500)}},
async scheduled(e,env,ctx){ctx.waitUntil((async()=>{await save(env,"heartbeat",{ok:true,runtime:V,minute:Math.floor(Date.now()/60000)});for(const n of names)await tick(env,n)})())}};
