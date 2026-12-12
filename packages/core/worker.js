let MEMORY = [];
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/job" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      // Check memory
      const found = MEMORY.find(m => m.input === input);
      if (found) {
        return Response.json({ok:true, id:found.id, job:body.job||"test", status:"completed", from_memory:true, result:found.result});
      }
      const id = "job_"+Date.now();
      const result = "CORE DONE - processed: " + input;
      MEMORY.unshift({id, input, result});
      MEMORY = MEMORY.slice(0,5);
      console.log(JSON.stringify({time: new Date().toISOString(), id, memory_size: MEMORY.length}));
      return Response.json({ok:true, id, job:body.job||"test", status:"completed", from_memory:false, result});
    }
    if (url.pathname === "/memory") {
      return Response.json({ok:true, memory: MEMORY});
    }
    return Response.json({ok:true, job:"health", status:"alive - core v1"});
  }
};
