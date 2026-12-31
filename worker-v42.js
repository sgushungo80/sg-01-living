const mem = new Map();
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    try {
      if (parts[0] === "health") return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", vms: 12, kv: !!env.SG_KV, store: "cache" });
      if (parts[0] === "put") {
        const bucket = parts[1] || "docs";
        const key = parts[2] || "readme";
        const value = parts.slice(3).join("/") || "";
        const id = bucket + "/" + key;
        const old = mem.get(id);
        const object = { bucket, key, value, version: (old?.version || 0) + 1, updated: new Date().toISOString() };
        mem.set(id, object);
        await caches.default.put("https://sg-store/" + id, Response.json(object));
        return Response.json({ ok: true, op: "put", object });
      }
      if (parts[0] === "get") {
        const bucket = parts[1] || "docs";
        const key = parts[2] || "readme";
        const id = bucket + "/" + key;
        let object = mem.get(id) || null;
        if (!object) {
          const hit = await caches.default.match("https://sg-store/" + id);
          if (hit) object = await hit.json();
        }
        return Response.json({ ok: !!object, op: "get", object });
      }
      return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", path: url.pathname });
    } catch (e) {
      return Response.json({ ok: false, error: String(e) }, { status: 500 });
    }
  },
  async scheduled() {}
};
