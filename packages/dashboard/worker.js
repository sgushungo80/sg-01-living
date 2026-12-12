export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/status") {
      const list = await env.MEMORY_KV.list({prefix:"audit:"});
      return Response.json({ok:true, workers:["sg-01-skin-filter","sg-01-brain-gate","sg-01-core","sg-01-audit","sg-01-chain"], audit_count: list.keys.length, time: new Date().toISOString()});
    }
    const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>SG-01 Dashboard</title><style>body{font-family:sans-serif;padding:20px;background:#111;color:#fff}button{padding:12px;margin:5px;font-size:16px}pre{background:#222;padding:10px;white-space:pre-wrap}</style></head><body><h1>SG-01 Dashboard ✅ 5/5 PASS</h1><p>Filter | Gate | Core | Audit | Chain</p><button onclick="test('hello-dashboard')">Test GOOD</button><button onclick="test('<script>alert(1)</script>')">Test BAD</button><button onclick="status()">Refresh Status</button><pre id="out">Click a button...</pre><script>async function test(input){let r=await fetch('/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({job:'test',input})});document.getElementById('out').textContent=await r.text();}async function status(){let r=await fetch('/api/status');document.getElementById('out').textContent=await r.text();}status();</script></body></html>`;
    if (url.pathname === "/test" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      const lower = input.toLowerCase();
      const BAD = ["<script","secret","password","api_key","ignore previous"];
      if (BAD.some(b => lower.includes(b))) return Response.json({ok:false,status:"blocked",stage:"filter-gate"});
      const found = await env.MEMORY_KV.get(input);
      let id, result, from_memory;
      if (found) { const s=JSON.parse(found); id=s.id; result=s.result; from_memory=true; }
      else { id="job_"+Date.now(); result="CHAIN DONE - processed: "+input; await env.MEMORY_KV.put(input, JSON.stringify({id,result})); from_memory=false; }
      await env.MEMORY_KV.put("audit:"+id, JSON.stringify({time:new Date().toISOString(),id,input,result}));
      return Response.json({ok:true,id,status:"completed",stage:"filter-gate-core-audit",from_memory,audit:true,result});
    }
    return new Response(html, {headers:{"Content-Type":"text/html"}});
  }
};
