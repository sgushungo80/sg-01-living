const BAD = ["<script", "secret", "password", "api_key", "ignore previous"];
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/job" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      const lower = input.toLowerCase();
      // 1 FILTER + 2 GATE
      if (BAD.some(b => lower.includes(b))) {
        return Response.json({ok:false, id:"", job:body.job||"test", status:"blocked", stage:"filter-gate", result:"blocked"});
      }
      // 3 CORE with KV memory
      const found = await env.MEMORY_KV.get(input);
      let id, result, from_memory;
      if (found) {
        const saved = JSON.parse(found);
        id = saved.id; result = saved.result; from_memory = true;
      } else {
        id = "job_"+Date.now();
        result = "CHAIN DONE - processed: " + input;
        await env.MEMORY_KV.put(input, JSON.stringify({id, result}));
        from_memory = false;
      }
      // 4 AUDIT
      const entry = {time: new Date().toISOString(), id, job: body.job||"test", input, result};
      await env.MEMORY_KV.put("audit:"+id, JSON.stringify(entry));
      return Response.json({ok:true, id, job:body.job||"test", status:"completed", stage:"filter-gate-core-audit", from_memory, audit:true, result});
    }
    return Response.json({ok:true, job:"health", status:"alive - chain v1"});
  }
};
