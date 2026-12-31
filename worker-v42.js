const store = new Map();

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const p = url.pathname;

    if (p === "/health") {
      return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", vms: 12 });
    }

    if (p === "/put") {
      const bucket = url.searchParams.get("bucket") || "docs";
      const key = url.searchParams.get("key") || "readme";
      const value = url.searchParams.get("value") || "";
      const id = bucket + "/" + key;
      const old = store.get(id);
      const object = { bucket, key, value, version: (old?.version || 0) + 1, updated: new Date().toISOString() };
      store.set(id, object);
      return Response.json({ ok: true, op: "put", object });
    }

    if (p === "/get") {
      const bucket = url.searchParams.get("bucket") || "docs";
      const key = url.searchParams.get("key") || "readme";
      const object = store.get(bucket + "/" + key) || null;
      return Response.json({ ok: !!object, op: "get", object });
    }

    return Response.json({ ok: true, runtime: "SG v42 OBJSTORE FULL", path: p });
  }
};
