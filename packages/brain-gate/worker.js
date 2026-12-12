const BAD = ["<script", "secret", "password", "api_key", "ignore previous"];
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/job" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      const input = String(body.input || "");
      const lower = input.toLowerCase();
      // GATE: check
      const blocked = BAD.some(b => lower.includes(b));
      const hash = "hash-" + input.length + "-" + input.slice(0,5);
      console.log(JSON.stringify({time: new Date().toISOString(), gate: blocked ? "BLOCK" : "ALLOW", hash}));
      if (blocked) {
        return Response.json({ok:false, id:"", job:body.job||"", status:"blocked", gate:"BLOCK", result:"blocked"});
      }
      return Response.json({ok:true, id:"job_"+Date.now(), job:body.job||"test", status:"completed", gate:"ALLOW", hash, result:"GATE PASSED - received: "+input});
    }
    return Response.json({ok:true, job:"health", status:"alive - brain-gate v1"});
  }
};
