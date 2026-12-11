// rebuild 2
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST,GET,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
    }
    if (url.pathname === '/' || url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, job: 'health', status: 'alive - skin only' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.pathname === '/job' && req.method === 'POST') {
      let body = {};
      try { body = await req.json(); } catch (e) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const input = String(body.input || '');
      if (!body.job || input.length > 10000) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const low = input.toLowerCase();
      if (low.includes('<script') || low.includes('ignore previous') || low.includes('system prompt') || low.includes('sg_token') || low.includes('gh_token')) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      return new Response(JSON.stringify({ ok: true, job: String(body.job).slice(0, 50), status: 'queued', filter: 'passed' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST,GET,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
    }
    if (url.pathname === '/' || url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, job: 'health', status: 'alive - skin only' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.pathname === '/job' && req.method === 'POST') {
      let body = {};
      try { body = await req.json(); } catch (e) { console.error('job body parse failed', e.message); return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const input = String(body.input || '');
      if (!body.job || input.length > 10000) { console.error('filter drop: shape'); return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const low = input.toLowerCase();
      if (low.includes('<script') || low.includes('ignore previous') || low.includes('system prompt') || low.includes('sg_token') || low.includes('gh_token')) { console.error('filter drop: attack pattern'); return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      console.error('filter pass: job=' + String(body.job).slice(0, 20) + ' size=' + input.length);
      return new Response(JSON.stringify({ ok: true, job: String(body.job).slice(0, 50), status: 'queued', filter: 'passed' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
};
