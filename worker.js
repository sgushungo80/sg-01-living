// rebuild 3
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST,GET,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
    }
    if (url.pathname === '/' || url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, job: 'health', status: 'alive - core v1' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    if (url.pathname === '/job' && req.method === 'POST') {
      let body = {};
      try { body = await req.json(); } catch (e) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const input = String(body.input || '');
      if (!body.job || input.length > 10000) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const low = input.toLowerCase();
      if (low.includes('<script') || low.includes('ignore previous') || low.includes('system prompt') || low.includes('sg_token') || low.includes('gh_token')) { return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 400, headers: { 'Content-Type': 'application/json' } }); }
      const id = 'job_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,6);
      const result = 'CORE RAN: job=' + String(body.job) + ' | input=' + input.slice(0,200) + ' | task=done | status=completed';
      return new Response(JSON.stringify({ ok: true, id, job: String(body.job), task: 'run', status: 'completed', result }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }
    return new Response(JSON.stringify({ ok: false, error: 'not-allowed' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }
};
