export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p === "/health") return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", vms: 12, kv: !!env.SG_KV });
      if (p === "/put") {
        const bucket = url.searchParams.get("bucket") || "docs";
        const key = url.searchParams.get("key") || "readme";
        const value = url.searchParams.get("value") || "";
        const id = bucket + "/" + key;
        const old = await env.SG_KV.get(id, "json");
        const object = { bucket, key, value, version: (old?.version || 0) + 1, updated: new Date().toISOString() };
        await env.SG_KV.put(id, JSON.stringify(object));
        return Response.json({ ok: true, op: "put", object });
      }
      if (p === "/get") {
        const bucket = url.searchParams.get("bucket") || "docs";
        const key = url.searchParams.get("key") || "readme";
        const object = await env.SG_KV.get(bucket + "/" + key, "json");
        return Response.json({ ok: !!object, op: "get", object });
      }
      return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", path: p });
    } catch (e) {
      return Response.json({ ok: false, error: String(e), kv: !!env.SG_KV }, { status: 500 });
    }
  },
  async scheduled() {}
};
