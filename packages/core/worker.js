export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/job" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      const found = await env.MEMORY_KV.get(input);
      if (found) {
        const saved = JSON.parse(found);
        return Response.json({ok:true, id:saved.id, job:body.job||"test", status:"completed", from_memory:true, result:saved.result});
      }
      const id = "job_"+Date.now();
      const result = "CORE DONE - processed: " + input;
      await env.MEMORY_KV.put(input, JSON.stringify({id, result}));
      return Response.json({ok:true, id, job:body.job||"test", status:"completed", from_memory:false, result});
    }
    if (url.pathname === "/memory") {
      const list = await env.MEMORY_KV.list();
      return Response.json({ok:true, memory_keys: list.keys});
    }
    return Response.json({ok:true, job:"health", status:"alive - core v1 kv"});
  }
};
