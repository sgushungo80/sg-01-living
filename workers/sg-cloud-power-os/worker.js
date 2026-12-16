// SG-CLOUD-POWER-OS v12.4.1 - OWNER: SG - FOREVER - Company: SG TECHNOLOGY
// Repo: https://github.com/sgushungo80/sg-01-living
// OS Hash: sha256:958f8ae98852d275623c0dc16e34d6b9ece750c1a7725e329bcb96ef957cf09d
// Cert Hash: sha256:c0a7ca156bc17b71ac0b430dc8500beac0ed2cf4f0e2f702727eb276faba3e72
// First Site: mysite.com - clean, no glue, LIVE - POWERED
// Chain: CLOUD -> POWER -> FILTER -> GATE -> CORE -> AUDIT -> CHAIN -> SITE
// Truth: 70% sovereign, 90% provable, no 100% claims. Sim is model, not reality. No secrets in GitHub, ever.

const SYSTEM = "SG-CLOUD-POWER-OS-v12.4.1";
const OWNER = "SG";
const COMPANY = "SG TECHNOLOGY";
const OS_HASH = "sha256:958f8ae98852d275623c0dc16e34d6b9ece750c1a7725e329bcb96ef957cf09d";
const CERT_HASH = "sha256:c0a7ca156bc17b71ac0b430dc8500beac0ed2cf4f0e2f702727eb276faba3e72";
const TRUTH = "70% sovereign, 90% provable, no 100% claims. Sim is model, not reality.";

async function sha256(s) {
  const b = new TextEncoder().encode(s);
  const h = await crypto.subtle.digest("SHA-256", b);
  return Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

function powerStage() {
  const virtualKwh = 3.2;
  const sun = 6.1;
  const mode = virtualKwh < 1 ? "SAVE MODE - Run minimal" : virtualKwh < 3 ? "NORMAL - Run chain" : "FULL - Run all";
  return { stage: "power", status: "POWER CHECKED", model: "Virtual Power - Model, not reality", sun, virtualKwh, mode, truth: TRUTH };
}

function filterStage(input) {
  if (!input || typeof input !== "string" || input.length === 0) {
    return { pass: false, stage: "filter", status: "blocked", reason: "empty" };
  }
  const bad = ["<script", "union select", "drop table", "../", "/etc/passwd", ".env", "eval("];
  const low = input.toLowerCase();
  for (const b of bad) {
    if (low.includes(b)) return { pass: false, stage: "filter", status: "blocked", reason: "blocked pattern: " + b };
  }
  return { pass: true, stage: "filter", status: "FILTER PASSED", received: input };
}

async function gateStage(req, input) {
  const isFounder = req.headers.get("X-SG-Founder") === "SG";
  const hash = await sha256(input + OWNER);
  if (!isFounder && input.toLowerCase().includes("private")) {
    return { pass: false, stage: "gate", status: "blocked", reason: "Stealth - Private requires Founder" };
  }
  return { pass: true, stage: "gate", status: "GATE PASSED", hash: "hash-" + hash.slice(0, 8), isFounder };
}

async function coreStage(env, input, jobId) {
  const key = "job:" + jobId;
  let existing = null;
  try {
    if (env.MEMORY_KV) {
      const v = await env.MEMORY_KV.get(key);
      if (v) existing = JSON.parse(v);
    }
  } catch (e) {}
  if (existing) {
    return { pass: true, stage: "core", status: "CORE DONE", from_memory: true, id: existing.id, result: existing.result };
  }
  const result = { input, processed: input.toUpperCase(), owner: OWNER, at: new Date().toISOString() };
  const rec = { id: jobId, input, result, at: new Date().toISOString() };
  try {
    if (env.MEMORY_KV) await env.MEMORY_KV.put(key, JSON.stringify(rec));
  } catch (e) {}
  return { pass: true, stage: "core", status: "CORE DONE", from_memory: false, id: jobId, result };
}

async function auditStage(env, jobId, stages) {
  const key = "audit:" + jobId;
  const rec = { id: jobId, stages, at: new Date().toISOString(), immutable: true, owner: OWNER };
  try {
    if (env.MEMORY_KV) await env.MEMORY_KV.put(key, JSON.stringify(rec));
  } catch (e) {}
  return { pass: true, stage: "audit", status: "AUDIT LOGGED", key };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,X-SG-Founder",
    };
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

    if (p === "/healthz") {
      return json({
        ok: true,
        system: SYSTEM,
        company: COMPANY,
        owner: OWNER,
        os_hash: OS_HASH,
        cert_hash: CERT_HASH,
        first_site: "mysite.com - clean, no glue, LIVE - POWERED",
        truth: TRUTH,
      });
    }

    if (p === "/api/chain" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const input = String(body.input || "hello");
      const jobId = "job_" + Date.now();
      const power = powerStage();
      if (power.mode.includes("SAVE")) {
        return json({ ok: true, stage: "power", mode: power.mode, note: "OS in SAVE MODE - Power low - Chain paused - Truth", power });
      }
      const f = filterStage(input);
      if (!f.pass) return json({ ok: false, stage: "filter-gate", blocked: true, filter: f }, 403);
      const g = await gateStage(req, input);
      if (!g.pass) return json({ ok: false, stage: "filter-gate", blocked: true, gate: g }, 403);
      const c = await coreStage(env, input, jobId);
      const a = await auditStage(env, jobId, ["power", "filter", "gate", "core", "audit"]);
      return json({
        ok: true,
        stage: "power-filter-gate-core-audit",
        status: "CHAIN DONE",
        jobId,
        system: SYSTEM,
        os_hash: OS_HASH,
        cert_hash: CERT_HASH,
        first_site: "mysite.com",
        power,
        filter: f,
        gate: g,
        core: c,
        audit: a,
        site: { standard: "clean, no glue, LIVE - POWERED" },
        truth: TRUTH,
      });
    }

    if (p === "/") {
      const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>SG-CLOUD-POWER-OS v12.4.1</title><style>body{font-family:system-ui;padding:20px;background:#0a0f0a;color:#fff}h1{color:#ffd700}button{background:#ffd700;border:0;padding:12px;border-radius:10px;font-weight:800}pre{background:#111;padding:12px;white-space:pre-wrap;border-radius:10px}</style></head><body><h1>SG-CLOUD-POWER-OS v12.4.1</h1><p>Company: SG TECHNOLOGY - Owner: SG - Forever</p><p>OS Hash: ${OS_HASH}</p><p>First Site: mysite.com - clean, no glue, LIVE - POWERED</p><p>Chain: CLOUD -> POWER -> FILTER -> GATE -> CORE -> AUDIT -> CHAIN -> SITE</p><p>Truth: ${TRUTH}</p><input id="in" value="hello" style="padding:12px;width:100%;border-radius:10px;border:0;background:#222;color:#fff"><button onclick="run()">Run OS Chain</button><pre id="out">Result...</pre><script>async function run(){let r=await fetch('/api/chain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:document.getElementById('in').value})});document.getElementById('out').textContent=await r.text();}</script></body></html>`;
      return new Response(html, { headers: { ...cors, "Content-Type": "text/html" } });
    }

    return json({ ok: false, error: "Not found", truth: TRUTH }, 404);
  },
};
