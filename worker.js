name: SG-FIX-WORKER
on: {workflow_dispatch: {}}
permissions: {contents: write}
jobs:
  fix:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Rewrite worker.js
        run: |
          cat > worker.js <<'JS'
          const V="SG v20 AUTOMATED LIVE";const started=Date.now();const kvStats={writes:0,skipped:0,reads:0,cacheHits:0,errors:0};
          const tools={brain:"SG-Brain",github:"SG-GitHub-Tool",teleport:"SG-Teleporter",rag:"SG-RAG-Memory",eval:"SG-Eval",cron:"SG-Cron-Heartbeat"};
          const vms=["vm-data","vm-identity","vm-gate","vm-observe","vm-shield","vm-resurrect","vm-shell","vm-commerce","vm-capsule","vm-cell","vm-mind","vm-pulse"];
          function json(x,s=200){return new Response(JSON.stringify(x,null,2),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}})}
          async function load(env,k){try{if(env&&env.SG_KV){kvStats.reads++;const v=await env.SG_KV.get(k);if(v)return JSON.parse(v)}}catch(e){kvStats.errors++}return null}
          async function save(env,k,v){try{if(env&&env.SG_KV){await env.SG_KV.put(k,JSON.stringify(v));kvStats.writes++;return{written:true}}}catch(e){kvStats.errors++}return{written:false}}
          function observe(){return{template:"V3",achievement:"Gap-BorrowPattern-Template-VM-DoctorProof-Scoreboard",planes:{inside:["cloudflare-worker","kv","ai","github"],alongside:["sg-forge","sg-doctor","sg-scoreboard","sg-peer","gitlab-mirror","capsule"],sovereign:["sg-os","vm-templates","executive-shell","identity","data-backup"]},lanes:{"A-runtime":"vm-pulse living KV write-only-changed cache breaker","B-proof":"vm-observe living SLO DORA VM scoreboard","C-sovereign":"capsule resurrect data next","D-enterprise":"shield shell commerce next"},virtual_machines:Object.fromEntries(vms.map(x=>[x,{desired:"running",actual:["vm-pulse","vm-observe","vm-mind","vm-gate"].includes(x)?"living":"registered",cell:"sg-living",peer:"sg-02",liquid:true,elastic:true}])),slo:{target:99.9,health:"/health",ready:"/ready",heartbeat:"/heartbeat",error_budget:"measured by doctor"},dora:{deploy_frequency:"forge daily + worker deploy",lead_time:"commit-to-live",change_fail_rate:"gate blocks bad",recovery_time:"peer sg-02 resurrect"},kv:kvStats,breaker:{open:false,fails:0},uptime_ms:Date.now()-started}}
          async function observeLive(env){const b=observe();const kv=await load(env,"scoreboard");if(kv&&kv.virtual_machines)b.virtual_machines=kv.virtual_machines;if(kv&&kv.lanes)b.lanes=kv.lanes;if(kv&&typeof kv.sovereign_ready!=="undefined")b.sovereign_ready=kv.sovereign_ready;return b}
          async function status(env){return{os:"SG-OS",version:11,runtime:V,owner:"SG",ok:true,cell:"sg-living",peer:"sg-02",agents:20,tools,heartbeat:await load(env,"heartbeat"),...await observeLive(env)}}
          export default{async fetch(req,env){const p=new URL(req.url).pathname;try{if(p==="/"||p==="/status")return json(await status(env));if(p==="/scoreboard")return json({scoreboard:true,...await status(env)});if(p==="/health")return json({ok:true,runtime:V,cell:"sg-living"});if(p==="/ready")return json({ready:true,runtime:V,kv:!!env.SG_KV,ai:!!env.AI,peer:!!env.SG_PEER});if(p==="/heartbeat"){const h={ok:true,runtime:V,cell:"sg-living",minute:Math.floor(Date.now()/60000),cron:"*/5 * * * *"};return json({...h,kv_write:await save(env,"heartbeat",h),kv:kvStats})}if(p==="/machine")return json({machine:"SG",tools,...await observeLive(env)});return json({error:"not found"},404)}catch(e){return json({error:String(e)},500)}},async scheduled(e,env,ctx){ctx.waitUntil(save(env,"heartbeat",{ok:true,runtime:V,cell:"sg-living",minute:Math.floor(Date.now()/60000),cron:"*/5 * * * *"}))}};
          JS
          node --check worker.js && head -1 worker.js
      - uses: stefanzweifel/git-auto-commit-action@v7
        with: {commit_message: "fix: restore worker.js JS, vision to VISION.md", file_pattern: "worker.js"}
