// SG v14 MACHINE LIVE
const V="SG v14 MACHINE LIVE";
class Bus{constructor(){this.subs={};this.log=[]}on(t,f){(this.subs[t]??=[]).push(f)}async emit(t,m){this.log.push({t,m,at:Date.now()});for(const f of this.subs[t]||[])await f(m)}}
class Agent{constructor(name,fn){this.name=name;this.fn=fn;this.state={runs:0}}async run(task,ctx){this.state.runs++;const out=await this.fn(task,ctx);return{agent:this.name,runs:this.state.runs,out}}}
const bus=new Bus();
const agents={
 builder:new Agent("SG-Builder",async t=>({built:t.prompt,artifact:"SG-"+Date.now()})),
 verifier:new Agent("SG-Verifier",async t=>({pass:!!t.prompt,score:t.prompt.length>3?100:50})),
 router:new Agent("SG-Router",async t=>({route:t.prompt.includes("dns")?"dns":t.prompt.includes("vps")?"infra":"facility"})),
 council:new Agent("SG-Council",async t=>{let votes=0;for(let i=0;i<14;i++)votes++;return{councils:14,votes,decision:"APPROVED"}}),
 supreme:new Agent("SG-Supreme",async(t,c)=>({collected:c,final:"EXECUTE"})),
 teleporter:new Agent("SG-Teleporter",async t=>({teleported:true,from:t.from,to:t.to,state:t.state}))
};
async function teleport(from,to,state){return agents.teleporter.run({from,to,state},{})}
async function machine(prompt){
 const ctx={prompt,steps:[]};
 await bus.emit("build",ctx);
 const route=await agents.router.run(ctx,ctx);ctx.steps.push(route);
 let built,verify,attempts=0;
 do{attempts++;built=await agents.builder.run(ctx,ctx);verify=await agents.verifier.run(ctx,ctx)}while(!verify.out.pass&&attempts<3);
 ctx.steps.push(built,verify);
 const tp=await teleport("SG-Builder","SG-Council",{prompt,built:built.out});ctx.steps.push(tp);
 const council=await agents.council.run(ctx,ctx);ctx.steps.push(council);
 const supreme=await agents.supreme.run(ctx,ctx.steps);
 return{version:V,machine:"LIVE",prompt,attempts,steps:ctx.steps,supreme,bus_log:bus.log};
}
function json(o){return new Response(JSON.stringify(o,null,2),{headers:{"content-type":"application/json","Access-Control-Allow-Origin":"*"}})}
export default{
 async fetch(req,env,ctx){
  const u=new URL(req.url),p=u.pathname,q=u.searchParams.get("prompt")||u.searchParams.get("q")||"";
  if(p==="/status")return json({version:V,alive:true,agents:Object.keys(agents),runs:Object.fromEntries(Object.entries(agents).map(([k,a])=>[k,a.state.runs]))});
  if(p==="/doctor")return json({version:V,ready:true,machine:await machine("doctor test")});
  if(p==="/network")return json({version:V,nodes:Object.keys(agents),bus_topics:Object.keys(bus.subs),log:bus.log});
  if(p==="/teleport")return json(await teleport(u.searchParams.get("from")||"SG-Router",u.searchParams.get("to")||"SG-Council",{task:q||"SG Task"}));
  if(p==="/run"||q)return json(await machine(q||"Build SG Facility"));
  if(p==="/terminal")return new Response(`<!DOCTYPE html><html><body style="background:#000;color:#0f0;font-family:monospace;padding:20px"><h1>SG v14 MACHINE TERMINAL</h1><input id=p style="width:80%;padding:10px" placeholder="Build..."><button onclick="go()">RUN MACHINE</button><pre id=o></pre><script>async function go(){let r=await fetch('/run?prompt='+encodeURIComponent(p.value));o.textContent=JSON.stringify(await r.json(),null,2)}<\/script></body></html>`,{headers:{"content-type":"text/html"}});
  if(p==="/")return new Response(`<!DOCTYPE html><html><body style="background:#000;color:#0f0;font-family:monospace;padding:20px"><h1>SG LIVING - SG PROD</h1><p>SG v14 MACHINE LIVE - Agentic Network - Teleport - Councils Decide</p><p><a style="color:#0ff" href="/terminal">TERMINAL</a> | <a style="color:#0ff" href="/run?prompt=Build%20SG%20Facility">RUN</a> | <a style="color:#0ff" href="/network">NETWORK</a> | <a style="color:#0ff" href="/teleport">TELEPORT</a> | <a style="color:#0ff" href="/status">STATUS</a></p><p>SG-FULL<br>MASTERY BOARD<br>ENVIRONMENTS<br>LEDGER<br>DECISIONS<br>NEXT</p></body></html>`,{headers:{"content-type":"text/html"}});
  return json({version:V,error:"Not found",path:p});
 },
 async scheduled(event,env,ctx){ctx.waitUntil(machine("cron heartbeat "+new Date().toISOString()))}
};
