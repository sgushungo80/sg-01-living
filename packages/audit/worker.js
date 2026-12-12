export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/job" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      const id = "job_"+Date.now();
      const entry = {time: new Date().toISOString(), id, job: body.job||"test", input, gate: "ALLOW", result: "AUDIT LOGGED - " + input};
      await env.MEMORY_KV.put("audit:"+id, JSON.stringify(entry));
      console.log(JSON.stringify(entry));
      return Response.json({ok:true, id, job:body.job||"test", status:"completed", audit:true, result: entry.result});
    }
    if (url.pathname === "/audit") {
      const list = await env.MEMORY_KV.list({prefix:"audit:"});
      return Response.json({ok:true, count: list.keys.length, keys: list.keys});
    }
    return Response.json({ok:true, job:"health", status:"alive - audit v1"});
  }
};
