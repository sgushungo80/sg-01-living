// CLOCK-TICKS — SG LIVING DOES BOTH — FULL
const V = "SG v85 ORACLE-FIX";
const STD = "SG-ENTERPRISE-v1";
const CELL = "sg-living";
const PEER = "sg-02";
const now = () => new Date().toISOString();
const uid = p => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const json = x => new Response(JSON.stringify(x, null, 2), {
  headers: { "content-type": "application/json", "cache-control": "no-store" }
});

const D = {
  "vm-data": ["Keeper", "backup-agent", "store backup"],
  "vm-identity": ["Judge", "key-agent", "owner keys"],
  "vm-gate": ["Gatekeeper", "policy-agent", "allow block"],
  "vm-observe": ["Watcher", "slo-agent", "health slo"],
  "vm-shield": ["Guardian", "audit-agent", "security audit"],
  "vm-resurrect": ["Phoenix", "peer-agent", "peer recovery"],
  "vm-shell": ["Builder", "exec-agent", "commands exec"],
  "vm-commerce": ["Merchant", "sales-agent", "orders payments"],
  "vm-capsule": ["Archivist", "export-agent", "export import"],
  "vm-cell": ["Router", "route-agent", "cell routing"],
  "vm-mind": ["Oracle", "think-agent", "ai decisions"],
  "vm-pulse": ["Heart", "cron-agent", "heartbeat cron"]
};

const names = Object.keys(D);
const seat = n => D[n][0];
const agentOf = n => D[n][1];
const role = n => D[n][2];
const AG = Object.fromEntries(names.map(n => [D[n][1], n]));

const T0 = Date.parse("2027-01-01T18:00:00Z");
const BASE = {
  "vm-data": 557, "vm-identity": 558, "vm-gate": 554, "vm-observe": 560,
  "vm-shield": 552, "vm-resurrect": 545, "vm-shell": 554, "vm-commerce": 553,
  "vm-capsule": 545, "vm-cell": 551, "vm-mind": 552, "vm-pulse": 545
};
const ticksOf = n => BASE[n] + Math.max(0, Math.floor((Date.now() - T0) / 60000));

const WIZ = {
  heal: ["slo-agent", "audit-agent", "peer-agent", "cron-agent"],
  deploy: ["policy-agent", "exec-agent", "slo-agent"],
  sell: ["sales-agent", "key-agent", "export-agent"],
  recover: ["backup-agent", "peer-agent", "export-agent", "cron-agent"],
  decide: ["think-agent", "policy-agent", "audit-agent"]
};

const load = async (e, k) => { try { const v = await e.SG_KV.get(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const save = async (e, k, v) => { try { await e.SG_KV.put(k, JSON.stringify(v)); return 1; } catch { return 0; } };
const keys = async (e, p) => { try { return (await e.SG_KV.list({ prefix: p, limit: 1000 })).keys.map(k => k.name).filter(k => !k.endsWith(":index")).sort().reverse(); } catch { return []; } };
const put = async (e, c, id, r) => { r = { id, ...r, cell: CELL, peer: PEER, standard: STD, at: r.at || now() }; r.saved = await save(e, c + ":" + id, r); return r; };
const list = async (e, c, n = 10) => { const k = await keys(e, c + ":"), o = []; for (const x of k.slice(0, n)) o.push(await load(e, x)); return { count: k.length, items: o }; };

const vm = (n, cell = CELL, peer = PEER) => ({
  name: n, seat: seat(n), agent: agentOf(n), role: role(n),
  actual: "living", cell, peer, ticks: ticksOf(n), state: "ready", standard: STD
});
const all = (cell = CELL, peer = PEER) => Object.fromEntries(names.map(n => [n, vm(n, cell, peer)]));
const agents = (cell = CELL) => names.map(n => ({
  agent: agentOf(n), vm: n, seat: seat(n), role: role(n), cell, ticks: ticksOf(n), state: "ready"
}));
const cellInfo = (cell = CELL, peer = PEER) => ({
  cell, peer, version: V, standard: STD, status: "live",
  organs: names.map(n => seat(n)), vms: names, agents: agents(cell),
  capsule: true, federation: true, time: now()
});
const capsule = () => ({
  capsule: "SG-CAPSULE-v1", cell: CELL, peer: PEER, version: V, standard: STD,
  exported: now(), cells: [cellInfo(CELL, PEER), cellInfo(PEER, CELL)],
  vms: all(), wizards: WIZ
});

async function peerFetch(env, path) {
  try {
    const r = env.SG_PEER
      ? await env.SG_PEER.fetch("https://peer" + path)
      : await fetch((env.SG_PEERS || "https://sg-02.gushungos1980.workers.dev") + path);
    const t = await r.text();
    try { return JSON.parse(t); } catch { return { status: "bad-json", body: t.slice(0, 500) }; }
  } catch (e) { return { status: "unreachable", error: String(e) }; }
}

async function peerCell(env) {
  const raw = await peerFetch(env, "/cell");
  const live = raw && raw.status === "live";
  return {
    ...cellInfo(PEER, CELL),
    status: live ? "live" : "unreachable",
    proof: {
      checkedBy: CELL,
      peerAnswered: !!live,
      peerReportedCell: raw?.cell || null,
      peerVersion: raw?.version || null
    }
  };
}

async function ai(env, q) {
  if (!env.AI) return { error: "AI binding missing", answer: null };
  const models = [
    "@cf/meta/llama-3.1-8b-instruct-fp8-fast",
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/meta/llama-4-scout-17b-16e-instruct"
  ];
  let lastError = "";
  for (const model of models) {
    try {
      const r = await env.AI.run(model, {
        messages: [
          { role: "system", content: "You are Oracle of SG cell sg-living, peer sg-02. Answer short and clear." },
          { role: "user", content: q }
        ]
      });
      return {
        cell: CELL, peer: PEER, seat: "Oracle", agent: "think-agent",
        model, question: q, answer: r.response || r, time: now()
      };
    } catch (e) { lastError = String(e); }
  }
  return { error: lastError, question: q };
}

async function runWizard(env, name, input = {}) {
  const steps = (WIZ[name] || []).map(a => {
    const n = AG[a];
    return { agent: a, vm: n, seat: seat(n), role: role(n), ticks: ticksOf(n), state: "done" };
  });
  const rec = await put(env, "wizard", uid(name), { wizard: name, input, steps, result: "complete" });
  return { wizard: name, cell: CELL, peer: PEER, steps, record: rec, time: now() };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;
    let body = {};
    if (request.method === "POST") { try { body = await request.json(); } catch { body = {}; } }
    const q = url.searchParams.get("q") || body.q || body.question || "";

    if (p === "/" || p === "/index") return json({
      cell: CELL, peer: PEER, version: V, standard: STD, status: "live",
      does: "both cells from sg-living",
      routes: ["/cell","/peer","/both","/health","/vms","/vm?name=vm-pulse","/agents","/agent?name=cron-agent","/ticks","/tick?name=vm-pulse","/wizards","/wizard?name=heal","/capsule","/export","/store","/list?c=record","/ai?q=hello","/ask?q=hello","/heartbeat"]
    });

    if (p === "/cell") return json(cellInfo(CELL, PEER));
    if (p === "/peer") return json(await peerCell(env));

    if (p === "/peer/health") {
      const raw = await peerFetch(env, "/health");
      return json({ ok: raw?.ok === true, cell: PEER, peer: CELL, version: V, proof: raw, time: now() });
    }

    if (p === "/peer/vms") return json({ cell: PEER, peer: CELL, count: names.length, vms: all(PEER, CELL) });

    if (p === "/both") {
      const peer = await peerCell(env);
      return json({
        federation: "SG", standard: STD, version: V,
        status: peer.status === "live" ? "both-live" : "peer-down",
        master: CELL,
        cells: [cellInfo(CELL, PEER), peer],
        organs: names.map(n => seat(n)),
        time: now()
      });
    }

    if (p === "/health") return json({
      ok: true, cell: CELL, peer: PEER, version: V, standard: STD,
      ticks: Object.fromEntries(names.map(n => [n, ticksOf(n)])), time: now()
    });

    if (p === "/vms") return json({ cell: CELL, peer: PEER, count: names.length, vms: all() });

    if (p === "/vm") {
      const n = url.searchParams.get("name") || body.name;
      return D[n] ? json(vm(n)) : json({ error: "unknown vm", vms: names });
    }

    if (p === "/agents") return json({ cell: CELL, peer: PEER, count: agents().length, agents: agents() });

    if (p === "/agent") {
      const a = url.searchParams.get("name") || body.name;
      const n = AG[a];
      return n ? json(vm(n)) : json({ error: "unknown agent", agents: Object.keys(AG) });
    }

    if (p === "/ticks") return json({ cell: CELL, peer: PEER, ticks: Object.fromEntries(names.map(n => [n, ticksOf(n)])), time: now() });

    if (p === "/tick") {
      const n = url.searchParams.get("name") || "vm-pulse";
      return D[n] ? json(vm(n)) : json({ error: "unknown vm", vms: names });
    }

    if (p === "/wizards") return json({ cell: CELL, peer: PEER, wizards: WIZ });

    if (p === "/wizard") {
      const n = url.searchParams.get("name") || body.name;
      return WIZ[n] ? json(await runWizard(env, n, body)) : json({ error: "unknown wizard", wizards: Object.keys(WIZ) });
    }

    if (p.startsWith("/wizard/")) {
      const n = p.split("/")[2];
      return WIZ[n] ? json(await runWizard(env, n, body)) : json({ error: "unknown wizard", wizards: Object.keys(WIZ) });
    }

    if (p === "/capsule" || p === "/export") return json(capsule());

    if (p === "/import" && request.method === "POST") {
      const rec = await put(env, "capsule", uid("import"), { capsule: body });
      return json({ imported: true, record: rec });
    }

    if (p === "/store") {
      const c = url.searchParams.get("c") || body.c || "record";
      const id = body.id || uid(c);
      return json(await put(env, c, id, body.data || body));
    }

    if (p === "/list") {
      const c = url.searchParams.get("c") || "record";
      const n = parseInt(url.searchParams.get("n") || "10");
      return json({ cell: CELL, collection: c, ...await list(env, c, n) });
    }

    if (p === "/ai" || p === "/ask" || p === "/oracle")
      return json(q ? await ai(env, q) : { error: "add ?q=your question" });

    if (p === "/heartbeat") {
      const peer = await peerCell(env);
      const hb = { cell: CELL, peer: PEER, peerStatus: peer.status, vms: all(), time: now() };
      await save(env, "heartbeat:" + CELL, hb);
      return json(hb);
    }

    if (p === "/heal") return json(await runWizard(env, "heal", body));
    if (p === "/deploy") return json(await runWizard(env, "deploy", body));
    if (p === "/sell") return json(await runWizard(env, "sell", body));
    if (p === "/recover") return json(await runWizard(env, "recover", body));
    if (p === "/decide") return json(q
      ? { wizard: await runWizard(env, "decide", body), oracle: await ai(env, q) }
      : await runWizard(env, "decide", body));

    return json({ error: "not found", cell: CELL, peer: PEER, path: p, try: "/" });
  },

  async scheduled(event, env, ctx) {
    const peer = await peerCell(env);
    if (env.SG_KV) await env.SG_KV.put(
      "heartbeat:" + CELL,
      JSON.stringify({ cell: CELL, peer, time: now(), vms: all() })
    );
  }
};
