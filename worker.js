// CLOCK-TICKS — CELL sg-living
const V="SG v80 CELL-FIX",STD="SG-ENTERPRISE-v1",CELL="sg-living",PEER="sg-02",now=()=>new Date().toISOString();
const json=x=>new Response(JSON.stringify(x,null,2),{headers:{"content-type":"application/json","cache-control":"no-store"}});
const D={"vm-data":["Keeper","backup-agent","store backup"],"vm-identity":["Judge","key-agent","owner keys"],"vm-gate":["Gatekeeper","policy-agent","allow block"],"vm-observe":["Watcher","slo-agent","health slo"],"vm-shield":["Guardian","audit-agent","security audit"],"vm-resurrect":["Phoenix","peer-agent","peer recovery"],"vm-shell":["Builder","exec-agent","commands exec"],"vm-commerce":["Merchant","sales-agent","orders payments"],"vm-capsule":["Archivist","export-agent","export import"],"vm-cell":["Router","route-agent","cell routing"],"vm-mind":["Oracle","think-agent","ai decisions"],"vm-pulse":["Heart","cron-agent","heartbeat cron"]};
const names=Object.keys(D),seat=n=>D[n][0],agentOf=n=>D[n][1],role=n=>D[n][2];
const T0=Date.parse("2027-01-01T18:00:00Z"),BASE={"vm-data":557,"vm-identity":558,"vm-gate":554,"vm-observe":560,"vm-shield":552,"vm-resurrect":545,"vm-shell":554,"vm-commerce":553,"vm-capsule":545,"vm-cell":551,"vm-mind":552,"vm-pulse":545};
const ticksOf=n=>BASE[n]+Math.max(0,Math.floor((Date.now()-T0)/60000));
const vm=n=>({name:n,seat:seat(n),agent:agentOf(n),role:role(n),actual:"living",cell:CELL,peer:PEER,ticks:ticksOf(n),state:"ready"});
const all=()=>Object.fromEntries(names.map(n=>[n,vm(n)]));

export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url);

    if(url.pathname==="/cell") return json({
      cell:CELL,peer:PEER,version:V,standard:STD,status:"live",
      organs:names.map(n=>seat(n)),vms:names,
      capsule:true,federation:true,time:now()
    });

    if(url.pathname==="/health") return json({ok:true,cell:CELL,peer:PEER,version:V,time:now()});
    if(url.pathname==="/vms") return json({cell:CELL,count:names.length,vms:all()});

    if(url.pathname==="/vm"){
      const n=url.searchParams.get("name");
      return D[n]?json(vm(n)):json({error:"unknown vm",vms:names});
    }

    if(url.pathname==="/") return json({
      cell:CELL,peer:PEER,version:V,status:"live",
      routes:["/cell","/health","/vms","/vm?name=vm-pulse"]
    });

    return json({error:"not found",cell:CELL,path:url.pathname});
  },
  async scheduled(event,env,ctx){
    if(env.SG_KV) await env.SG_KV.put("heartbeat:"+CELL,JSON.stringify({cell:CELL,time:now(),vms:all()}));
  }
};
