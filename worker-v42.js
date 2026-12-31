const mem = new Map();
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    try {
      if (parts[0] === "health") return Response.json({ ok: true, runtime: "SG v43 OBJSTORE FULL", vms: 12, kv: !!env.SG_KV, store: "cache", objects: mem.size });
      if (parts[0] === "put") {
        const bucket = parts[1] || "docs", key = parts[2] || "readme", value = parts.slice(3).join("/") || "";
        const id = bucket + "/" + key, old = mem.get(id);
        const object = { bucket, key, value, version: (old?.version || 0) + 1, updated: new Date().toISOString() };
        mem.set(id, object);
        await caches.default.put("https://sg-store/" + id, Response.json(object));
        return Response.json({ ok: true, op: "put", object });
      }
      if (parts[0] === "get") {
        const id = (parts[1] || "docs") + "/" + (parts[2] || "readme");
        let object = mem.get(id) || null;
        if (!object) { const hit = await caches.default.match("https://sg-store/" + id); if (hit) object = await hit.json(); }
        return Response.json({ ok: !!object, op: "get", object });
      }
      if (parts[0] === "list") {
        const bucket = parts[1] || null;
        const objects = [...mem.values()].filter(o => !bucket || o.bucket === bucket);
        return Response.json({ ok: true, op: "list", count: objects.length, objects });
      }
      if (parts[0] === "delete") {
        const id = (parts[1] || "docs") + "/" + (parts[2] || "readme");
        const existed = mem.delete(id);
        await caches.default.delete("https://sg-store/" + id);
        return Response.json({ ok: true, op: "delete", id, existed });
      }
      return Response.json({ ok: true, runtime: "SG v43 OBJSTORE FULL", path: url.pathname });
    } catch (e) { return Response.json({ ok: false, error: String(e) }, { status: 500 }); }
  },
  async scheduled() {}
};
