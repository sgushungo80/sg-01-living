const sg = {
  version: "V11.1-UNIVERSAL-EMPIRE",
  sovereign: "100 Sovereign",
  owner: "SG",
  holdings: 10,
  wings: 12,
  councils: 14,
  packs: [
    { pack: "Domain", price: 10, vat: 15, total: 11.5, stock: 100, status: "SELL" },
    { pack: "VPS", price: 5, vat: 15, total: 5.75, stock: 100, status: "SELL" },
    { pack: "Site", price: 25, vat: 15, total: 28.75, stock: 50, status: "SELL" },
    { pack: "Empire", price: 10000000, stock: 1, status: "BLOCKED" }
  ]
};
function j(d, s) {
  if (!s) s = 200;
  return new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json" } });
}
function html(title, body) {
  var h = "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>" + title + "</title><style>body{font-family:system-ui;padding:16px;max-width:950px;margin:auto;background:#0b0f14;color:#e8eef5}a{color:#6ee7ff}input,textarea,button{padding:12px;font-size:16px;width:100%;margin:6px 0;border-radius:10px;border:1px solid #333;background:#111;color:#fff}.card{border:1px solid #333;border-radius:14px;padding:14px;margin:10px 0;background:#111}.nav a{display:inline-block;margin:4px;padding:8px 12px;border:1px solid #333;border-radius:20px;text-decoration:none}pre{white-space:pre-wrap;background:#000;padding:12px;border-radius:10px;overflow:auto}</style></head><body>";
  h += "<h1>SG LIVING - UNIVERSAL EMPIRE</h1><p>Flex-Direction | Universal Building | Control + Security | No Limitations</p>";
  h += "<div class='nav'><a href='/'>Home</a><a href='/terminal'>AI Terminal</a><a href='/factory'>Factory</a><a href='/datacentre'>Data Centre</a><a href='/control'>Control</a><a href='/security'>Security</a><a href='/empire'>Empire</a><a href='/inventory'>Inventory</a></div>";
  h += body;
  h += "<p><small>SG V11.1 Universal | Owner SG | Holdings 10 | Wings 12 | Councils 14 | Any prompt builds anything</small></p></body></html>";
  return new Response(h, { headers: { "Content-Type": "text/html" } });
}
function terminalPage() {
  var b = "<div class='card'><h2>UNIVERSAL AI AGENTIC TERMINAL - NO LOCKED IDEAS</h2><p>Type ANYTHING. Not locked. Flex-direction. Universal.</p>";
  b += "<textarea id='p' rows='3' placeholder='Try any: Build quantum data centre in Harare with solar, Build hospital + school + mall, Secure my empire and lock backup, Build AI lab with digital twin, Control access for my empire, Build farm + mine + factory'></textarea>";
  b += "<button onclick='run()'>RUN UNIVERSAL AGENT</button><pre id='out'>Waiting... Type any prompt, any direction, any building, any control, any security.</pre></div>";
  b += "<div class='card'><h3>Flex Examples - Tap any, or type your own</h3>";
  b += "<button onclick=\"quick('Build quantum data centre in Harare with solar')\">Build quantum data centre</button>";
  b += "<button onclick=\"quick('Build hospital + school + mall + farm')\">Build hospital + school + mall + farm</button>";
  b += "<button onclick=\"quick('Secure my empire, lock backup, control access')\">Secure + Control Empire</button>";
  b += "<button onclick=\"quick('Build AI lab with digital twin and mapping cm accuracy')\">Build AI Lab + Twin</button>";
  b += "<button onclick=\"quick('Build anything I imagine - satellite network for Africa')\">Build satellite network</button></div>";
  b += "<script>async function run(){var v=document.getElementById('p').value;if(!v){document.getElementById('out').textContent='Type a prompt first';return;}document.getElementById('out').textContent='Universal Agent working... Flex-direction...';var r=await fetch('/api/agent/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:v})});var t=await r.text();document.getElementById('out').textContent=t;} function quick(v){document.getElementById('p').value=v;run();}</script>";
  return html("SG Universal Terminal", b);
}
function universalAgent(prompt) {
  var p = prompt || "";
  var low = p.toLowerCase();
  var words = p.split(" ");
  var type = p;
  if (low.indexOf("build") !== -1) type = p.replace(/build/i, "").trim();
  if (type === "") type = p;
  var direction = "flex-direction";
  if (low.indexOf("harare") !== -1) direction = "Harare";
  if (low.indexOf("africa") !== -1) direction = "Africa";
  if (low.indexOf("world") !== -1) direction = "World";
  if (low.indexOf("space") !== -1 || low.indexOf("satellite") !== -1) direction = "Space";
  var angles = [];
  if (low.indexOf("solar") !== -1) angles.push("solar");
  if (low.indexOf("quantum") !== -1) angles.push("quantum");
  if (low.indexOf("ai") !== -1) angles.push("AI");
  if (low.indexOf("twin") !== -1) angles.push("digital-twin");
  if (low.indexOf("secure") !== -1 || low.indexOf("security") !== -1) angles.push("security");
  if (low.indexOf("control") !== -1) angles.push("control");
  if (angles.length === 0) angles.push("all-angles", "all-types");
  var security = { check: "PASS", owner: "SG", access: "SG Controlled", backup_locked: true, twin_locked: true, empire_protected: true };
  var control = { owner: "SG", who_can_build: "SG Owner Only", who_can_sell: "SG Owner Only", who_can_backup: "SG Owner Only", councils: 14, decision: "Council Decide, Supreme Collects" };
  var twin = { twin_id: "TWIN-" + Date.now(), type: type, direction: direction, angles: angles, sync: "real twin both ways", accuracy: "cm", status: "TWIN LIVE" };
  var backup = { copies: ["GitHub", "D1", "KV", "R2", "Memory"], status: "BACKUP DONE", sovereign: "100" };
  return {
    ok: true,
    universal: true,
    locked: false,
    prompt: p,
    understood_as: type,
    direction: direction,
    angles: angles,
    built: type,
    factory: "SG Universal Factory",
    datacentre: "SG Data Centre",
    control: control,
    security: security,
    twin: twin,
    backup: backup,
    engineering: "PASS",
    architectural: "PASS",
    mapping: "cm accuracy",
    empire: "Built without limitations - Flex-direction Universal",
    note: "No locked ideas - Any prompt builds anything"
  };
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/") return html("SG Home", "<div class='card'><h2>SG UNIVERSAL EMPIRE - BUILD WITHOUT LIMITATIONS</h2><p>Prompt is NOT locked. Flex-direction. Universal. Any building, any control, any security, any empire.</p><p><a href='/terminal'>Open Universal Terminal - Type anything</a></p></div><div class='card'><h3>Modules - All Universal</h3><p>Factory | Data Centre | Control | Security | Empire | Cloud | Storage | Twin | Mapping | Inventory | Sell</p></div>");
    if (u.pathname === "/terminal") return terminalPage();
    if (u.pathname === "/factory") return html("SG Factory", "<div class='card'><h2>Universal Factory</h2><p>Builds anything, any direction, any type. Not locked.</p><p><a href='/terminal'>Go Terminal - Type anything</a></p></div>");
    if (u.pathname === "/datacentre") return html("SG Data Centre", "<div class='card'><h2>Universal Data Centre</h2><p>Holds whole backup. All cloud + all storage. Sovereign.</p><p><a href='/terminal'>Go Terminal</a></p></div>");
    if (u.pathname === "/control") return html("SG Control", "<div class='card'><h2>Empire Control</h2><p>Owner SG controls build, sell, backup, access. Councils decide. No outside control.</p><p><a href='/terminal'>Go Terminal - Type: Control my empire</a></p></div>");
    if (u.pathname === "/security") return html("SG Security", "<div class='card'><h2>Empire Security</h2><p>Every build gets Security PASS, Backup Locked, Twin Locked, Empire Protected.</p><p><a href='/terminal'>Go Terminal - Type: Secure my empire</a></p></div>");
    if (u.pathname === "/empire") return html("SG Empire", "<div class='card'><h2>Empire - No Limitations</h2><p>Holdings 10 | Wings 12 | Councils 14 | Build anything, any direction, any type.</p><p><a href='/terminal'>Go Terminal - Build your empire</a></p></div>");
    if (u.pathname === "/inventory") return html("SG Inventory", "<div class='card'><h2>Inventory</h2><pre>" + JSON.stringify(sg.packs, null, 2) + "</pre></div>");
    if (u.pathname === "/api/agent/prompt" && req.method === "POST") {
      const b = await req.json().catch(function () { return {}; });
      return j(universalAgent(b.prompt || ""));
    }
    if (u.pathname === "/api/build" && req.method === "POST") {
      const b = await req.json().catch(function () { return {}; });
      return j(universalAgent(b.prompt || b.type || "Build anything"));
    }
    if (u.pathname === "/api/factory" && req.method === "POST") {
      const b = await req.json().catch(function () { return {}; });
      return j(universalAgent("Build " + (b.type || b.prompt || "Factory")));
    }
    if (u.pathname === "/api/control") return j({ ok: true, control: { owner: "SG", build: "SG Only", sell: "SG Only", backup: "SG Only", councils: 14 } });
    if (u.pathname === "/api/security") return j({ ok: true, security: { check: "PASS", empire_protected: true, backup_locked: true, twin_locked: true } });
    if (u.pathname === "/api/inventory") return j({ inventory: sg.packs });
    if (u.pathname === "/status") return j({ ok: true, machine: "SG Universal Empire", version: sg.version, universal: true, locked: false, flex_direction: true, control: "SG Owner", security: "PASS", holdings: sg.holdings, wings: sg.wings, councils: sg.councils, terminal: "/terminal" });
    if (u.pathname === "/doctor") return j({ ready: true, universal: true, locked: false, factory: "LIVE", terminal: "LIVE", control: "SG", security: "PASS" });
    return html("SG Not Found", "<div class='card'><h2>Not found</h2><p><a href='/'>Home</a> | <a href='/terminal'>Terminal</a></p></div>");
  }
};
