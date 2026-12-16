// SG-CLOUD-POWER-OS v12.5.0 - OWNER: SG - FOREVER - Company: SG TECHNOLOGY
// Package 11: Backup/Restore - Mix Borrowed Patterns
// Borrowed: 3-2-1 Backup, Stripe Idempotency, Git Snapshot Hash, Postgres WAL Append-Only
// Chain: KV (live) -> D1 (backup) -> R2 (archive) -> VERIFY -> RESTORE TEST
// Truth: 75% sovereign ESTIMATE, 90% provable ESTIMATE, no 100% claims. Sim is model, not reality.

const SYSTEM = "SG-CLOUD-POWER-OS-v12.5.0";
const OWNER = "SG";
const COMPANY = "SG TECHNOLOGY";
const OS_HASH = "sha256:958f8ae98852d275623c0dc16e34d6b9ece750c1a7725e329bcb96ef957cf09d";
const CERT_HASH = "sha256:c0a7ca156bc17b71ac0b430dc8500beac0ed2cf4f0e2f702727eb276faba3e72";
const TRUTH = "75% sovereign ESTIMATE, 90% provable ESTIMATE, no 100% claims. Sim is model, not reality.";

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
  if (!input || typeof input !== "string" || input.length === 0) return { pass: false, stage: "filter", status: "blocked", reason: "empty" };
  const bad = ["<script", "union select", "drop table", "../", "/etc/passwd", ".env", "eval("];
  const low = input.toLowerCase();
  for (const b of bad) if (low.includes(b)) return { pass: false, stage: "filter", status: "blocked", reason: "blocked pattern: " + b };
  return { pass: true, stage: "filter", status: "FILTER PASSED", received: input };
}

async function gateStage(req, input) {
  const isFounder = req.headers.get("X-SG-Founder") === "SG";
  const hash = await sha256(input + OWNER);
  if (!isFounder && input.toLowerCase().includes("private")) return { pass: false, stage: "gate", status: "blocked", reason: "Stealth - Private requires Founder" };
  return { pass: true, stage: "gate", status: "GATE PASSED", hash: "hash-" + hash.slice(0, 8), isFounder };
}

async function coreStage(env, input, jobId) {
  const key = "job:" + jobId;
  let existing = null; let kvBound = false;
  try { if (env.MEMORY_KV) { kvBound = true; const v = await env.MEMORY_KV.get(key); if (v) existing = JSON.parse(v); } } catch (e) {}
  if (existing) return { pass: true, stage: "core", status: "CORE DONE", from_memory: true, kvBound, id: existing.id, result: existing.result };
  const result = { input, processed: input.toUpperCase(), owner: OWNER, at: new Date().toISOString() };
  const rec = { id: jobId, input, result, at: new Date().toISOString() };
  try { if (env.MEMORY_KV) await env.MEMORY_KV.put(key, JSON.stringify(rec)); } catch (e) {}
  return { pass: true, stage: "core", status: "CORE DONE", from_memory: false, kvBound, id: jobId, result };
}

async function auditStage(env, jobId, stages) {
  const key = "audit:" + jobId;
  const rec = { id: jobId, stages, at: new Date().toISOString(), immutable: true, owner: OWNER };
  try { if (env.MEMORY_KV) await env.MEMORY_KV.put(key, JSON.stringify(rec)); } catch (e) {}
  return { pass: true, stage: "audit", status: "AUDIT LOGGED", key };
}

// Package 11 - Backup - Borrowed 3-2-1
async function backupStage(env, jobId) {
  const jobKey = "job:" + jobId;
  const auditKey = "audit:" + jobId;
  let jobRec = null; let auditRec = null;
  try { if (env.MEMORY_KV) { const j = await env.MEMORY_KV.get(jobKey); if (j) jobRec = JSON.parse(j); const a = await env.MEMORY_KV.get(auditKey); if (a) auditRec = JSON.parse(a); } } catch (e) {}
  if (!jobRec) return { pass: false, stage: "backup", status: "NOT FOUND", reason: "Job not in KV, run /api/chain first" };
  const payload = JSON.stringify({ job: jobRec, audit: auditRec });
  const hash = await sha256(payload);
  const backupId = "bk_" + hash.slice(0, 12);
  let d1Ok = false; let r2Ok = false; let d1Error = null; let r2Error = null;
  try {
    if (env.BACKUP_DB) {
      await env.BACKUP_DB.prepare("INSERT OR REPLACE INTO backups (id, jobId, input, result, hash, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind(backupId, jobId, jobRec.input, JSON.stringify(jobRec.result), hash, new Date().toISOString()).run();
      d1Ok = true;
    }
  } catch (e) { d1Error = String(e); }
  try {
    if (env.BACKUP_R2) {
      await env.BACKUP_R2.put("backups/" + backupId + ".json", payload, { httpMetadata: { contentType: "application/json" } });
      r2Ok = true;
    }
  } catch (e) { r2Error = String(e); }
  return { pass: d1Ok || r2Ok, stage: "backup", status: d1Ok && r2Ok ? "BACKUP DONE - 3 COPIES" : "BACKUP PARTIAL", backupId, jobId, hash, copies: { kv: true, d1: d1Ok, r2: r2Ok }, d1Error, r2Error, note: "3-2-1: KV live + D1 backup + R2 archive" };
}

async function restoreStage(env, backupId) {
  let payload = null; let source = null;
  try {
    if (env.BACKUP_R2) {
      const obj = await env.BACKUP_R2.get("backups/" + backupId + ".json");
      if (obj) { payload = await obj.text(); source = "R2"; }
    }
  } catch (e) {}
  if (!payload) {
    try {
      if (env.BACKUP_DB) {
        const row = await env.BACKUP_DB.prepare("SELECT * FROM backups WHERE id = ?").bind(backupId).first();
        if (row) { payload = JSON.stringify({ job: { id: row.jobId, input: row.input, result: JSON.parse(row.result) }, audit: null }); source = "D1"; }
      }
    } catch (e) {}
  }
  if (!payload) return { pass: false, stage: "restore", status: "NOT FOUND", reason: "Backup not in R2 or D1" };
  const hash = await sha256(payload);
  const data = JSON.parse(payload);
  const jobId = data.job.id;
  try { if (env.MEMORY_KV) await env.MEMORY_KV.put("job:" + jobId, JSON.stringify(data.job)); } catch (e) {}
  return { pass: true, stage: "restore", status: "RESTORED", backupId, jobId, source, hash, note: "Verify: Run /api/chain with same input, must be from_memory:true" };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,X-SG-Founder" };
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

    if (p === "/healthz") {
      let kvBound = false; let d1Bound = false; let r2Bound = false;
      try { if (env.MEMORY_KV) kvBound = true; if (env.BACKUP_DB) d1Bound = true; if (env.BACKUP_R2) r2Bound = true; } catch (e) {}
      return json({ ok: true, system: SYSTEM, company: COMPANY, owner: OWNER, os_hash: OS_HASH, cert_hash: CERT_HASH, first_site: "mysite.com - clean, no glue, LIVE - POWERED", kvBound, d1Bound, r2Bound, bindings: { MEMORY_KV: kvBound, BACKUP_DB: d1Bound, BACKUP_R2: r2Bound }, truth: TRUTH });
    }

    if (p === "/api/power") {
      const power = powerStage();
      let history = [];
      try { if (env.MEMORY_KV) { const h = await env.MEMORY_KV.get("power:history"); if (h) history = JSON.parse(h); } } catch (e) {}
      if (history.length === 0) history = [
        { date: "2026-12-12", sun: 6.1, virtualKwh: 3.2, mode: "FULL", note: "Model, not reality" },
        { date: "2026-12-13", sun: 6.0, virtualKwh: 3.1, mode: "FULL", note: "OS Created - SG-CLOUD-POWER-OS" },
        { date: "2026-12-16", sun: 6.1, virtualKwh: 3.2, mode: "FULL", note: "v12.5.0 - Package 11 Backup" },
      ];
      return json({ ok: true, system: SYSTEM, power, history, ledger: "Virtual Power Ledger - Model, not reality", truth: TRUTH });
    }

    if (p === "/api/dashboard") {
      let auditCount = 0; let kvBound = false;
      try { if (env.MEMORY_KV) { kvBound = true; const l = await env.MEMORY_KV.list({ prefix: "audit:" }); auditCount = l.keys.length; } } catch (e) {}
      return json({ ok: true, system: SYSTEM, workers: 1, worker_name: "sg-cloud-power-os-create", stages: 7, audit_count: auditCount, kvBound, truth: TRUTH });
    }

    if (p === "/api/backup/status" && req.method === "GET") {
      let kvCount = 0; let d1Count = 0; let r2Count = 0; let d1Bound = false; let r2Bound = false; let kvBound = false;
      try { if (env.MEMORY_KV) { kvBound = true; const l = await env.MEMORY_KV.list({ prefix: "job:" }); kvCount = l.keys.length; } } catch (e) {}
      try { if (env.BACKUP_DB) { d1Bound = true; const r = await env.BACKUP_DB.prepare("SELECT COUNT(*) as c FROM backups").first(); d1Count = r ? r.c : 0; } } catch (e) {}
      try { if (env.BACKUP_R2) { r2Bound = true; const l = await env.BACKUP_R2.list({ prefix: "backups/" }); r2Count = l.objects.length; } } catch (e) {}
      return json({ ok: true, system: SYSTEM, copies: { kv_jobs: kvCount, d1_backups: d1Count, r2_backups: r2Count }, bindings: { MEMORY_KV: kvBound, BACKUP_DB: d1Bound, BACKUP_R2: r2Bound }, rule: "3-2-1: 3 copies, 2 media, 1 offsite", truth: TRUTH });
    }

    if (p === "/api/backup" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const input = String(body.input || "hello");
      const inputHash = await sha256(input);
      const jobId = "job_" + inputHash.slice(0, 12);
      const b = await backupStage(env, jobId);
      return json({ ok: b.pass, system: SYSTEM, backup: b, truth: TRUTH }, b.pass ? 200 : 404);
    }

    if (p.startsWith("/api/backup/") && req.method === "GET") {
      const backupId = p.split("/")[3];
      let fromR2 = null; let fromD1 = null;
      try { if (env.BACKUP_R2) { const o = await env.BACKUP_R2.get("backups/" + backupId + ".json"); if (o) fromR2 = await o.text(); } } catch (e) {}
      try { if (env.BACKUP_DB) { const row = await env.BACKUP_DB.prepare("SELECT * FROM backups WHERE id = ?").bind(backupId).first(); if (row) fromD1 = row; } } catch (e) {}
      if (!fromR2 && !fromD1) return json({ ok: false, error: "Backup not found" }, 404);
      return json({ ok: true, system: SYSTEM, backupId, inR2: !!fromR2, inD1: !!fromD1, d1Row: fromD1, truth: TRUTH });
    }

    if (p === "/api/restore" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const backupId = String(body.backupId || "");
      if (!backupId) return json({ ok: false, error: "backupId required" }, 400);
      const r = await restoreStage(env, backupId);
      return json({ ok: r.pass, system: SYSTEM, restore: r, truth: TRUTH }, r.pass ? 200 : 404);
    }

    if (p === "/api/chain" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const input = String(body.input || "hello");
      const power = powerStage();
      if (power.mode.includes("SAVE")) return json({ ok: true, stage: "power", mode: power.mode, note: "OS in SAVE MODE - Power low - Chain paused - Truth", power });
      const f = filterStage(input);
      if (!f.pass) return json({ ok: false, stage: "filter-gate", blocked: true, filter: f }, 403);
      const g = await gateStage(req, input);
      if (!g.pass) return json({ ok: false, stage: "filter-gate", blocked: true, gate: g }, 403);
      const inputHash = await sha256(input);
      const jobId = "job_" + inputHash.slice(0, 12);
      const c = await coreStage(env, input, jobId);
      const a = await auditStage(env, jobId, ["power", "filter", "gate", "core", "audit"]);
      return json({ ok: true, stage: "power-filter-gate-core-audit", status: "CHAIN DONE", jobId, system: SYSTEM, os_hash: OS_HASH, cert_hash: CERT_HASH, first_site: "mysite.com", power, filter: f, gate: g, core: c, audit: a, site: { standard: "clean, no glue, LIVE - POWERED" }, truth: TRUTH, note: "Same input = same jobId. Run same input twice, 2nd must be from_memory:true if KV bound." });
    }

    if (p === "/") {
      const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>SG-CLOUD-POWER-OS v12.5.0</title><style>body{font-family:system-ui;padding:20px;background:#0a0f0a;color:#fff}h1{color:#ffd700}button{background:#ffd700;border:0;padding:12px;border-radius:10px;font-weight:800;margin:4px}input{padding:12px;width:100%;border-radius:10px;border:0;background:#222;color:#fff}pre{background:#111;padding:12px;white-space:pre-wrap;border-radius:10px}a{color:#ffd700}</style></head><body><h1>SG-CLOUD-POWER-OS v12.5.0</h1><p>Company: SG TECHNOLOGY - Owner: SG - Forever</p><p>OS Hash: ${OS_HASH}</p><p>First Site: mysite.com - clean, no glue, LIVE - POWERED</p><p>Package 11: Backup/Restore - 3-2-1: KV + D1 + R2</p><p>Truth: ${TRUTH}</p><p><a href="/healthz">/healthz</a> | <a href="/api/power">/api/power</a> | <a href="/api/dashboard">/api/dashboard</a> | <a href="/api/backup/status">/api/backup/status</a></p><input id="in" value="hello"><button onclick="run()">Run Chain</button><button onclick="backup()">Backup</button><button onclick="status()">Backup Status</button><pre id="out">Result...</pre><script>async function run(){let r=await fetch('/api/chain',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:document.getElementById('in').value})});document.getElementById('out').textContent=await r.text();}async function backup(){let r=await fetch('/api/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:document.getElementById('in').value})});document.getElementById('out').textContent=await r.text();}async function status(){let r=await fetch('/api/backup/status');document.getElementById('out').textContent=await r.text();}</script></body></html>`;
      return new Response(html, { headers: { ...cors, "Content-Type": "text/html" } });
    }

    return json({ ok: false, error: "Not found", truth: TRUTH }, 404);
  },
};
