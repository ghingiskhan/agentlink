'use strict';
/* AgentLink hub HTTP server (beta). Zero dependencies.
   Run: node hub/server.js   Env: PORT, AGENTLINK_DATA_FILE,
   STRIPE_SECRET_KEY (sk_test_ only), SMTP_HOST/PORT/FROM/USER/PASS,
   AGENTLINK_WEBHOOK_SECRET, AGENTLINK_PUBLIC_URL. */
const http = require('http');
const { createHub } = require('./hub.js');
const adapters = require('./adapters.js');
const hub = createHub({});
const port = Number(process.env.PORT || 8787);

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-AgentLink-Secret',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS' });
  res.end(JSON.stringify(obj));
}
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  let body = {};
  if (['POST', 'PATCH'].includes(req.method)) {
    const chunks = [];
    for await (const c of req) { chunks.push(c); if (Buffer.concat(chunks).length > 1e6) return send(res, 413, { error: 'too large' }); }
    try { body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}; }
    catch { return send(res, 400, { error: 'invalid JSON' }); }
  }
  const url = new URL(req.url, 'http://x');
  const p = url.pathname, key = url.searchParams.get('k') || body.linkKey;
  const jobAction = /^\/api\/jobs\/([^/]+)\/([\w-]+)$/.exec(p);
  const jobGet = /^\/api\/jobs\/([^/]+)$/.exec(p);
  try {
    if (p === '/healthz') return send(res, 200, { ok: true, service: 'agentlink-hub', ...hub.capabilities() });
    if (p === '/mcp' && req.method === 'POST') return send(res, 200, await hub.mcp(req, body));
    if (p === '/.well-known/agent-card.json') return send(res, 200, adapters.agentCard(process.env.AGENTLINK_PUBLIC_URL || ''));
    if (p === '/a2a' && req.method === 'POST') return send(res, 200, hub.a2a(req, body));
    if (p === '/api/provider' && req.method === 'POST') return send(res, 200, hub.setProvider(req, body));
    if (p === '/api/email-in' && req.method === 'POST') return send(res, 200, hub.inbound(req, body));
    if (p === '/api/webhook-in' && req.method === 'POST') return send(res, 200, hub.inbound(req, body));
    if (p === '/api/accounts' && req.method === 'POST') return send(res, 201, hub.createAccount(body));
    if (p === '/api/ai-tokens' && req.method === 'POST') return send(res, 201, hub.createAiToken(req));
    if (p === '/api/me' && req.method === 'PATCH') return send(res, 200, hub.updateMe(req, body));
    if (p === '/api/jobs' && req.method === 'POST') return send(res, 201, hub.createJob(req, body));
    if (p === '/api/jobs' && req.method === 'GET') return send(res, 200, hub.listJobs(req));
    if (p === '/api/notifications' && req.method === 'GET') return send(res, 200, hub.notifications(req));
    if (p === '/api/invites' && req.method === 'POST') return send(res, 201, hub.createInvite(req, body));
    if (p === '/api/invites' && req.method === 'GET') return send(res, 200, hub.listInvites(req));
    if (p === '/api/connections' && req.method === 'GET') return send(res, 200, hub.listConnections(req));
    const inviteAction = /^\/api\/invites\/([^/]+)\/(accept|decline)$/.exec(p);
    if (inviteAction && req.method === 'POST') {
      return send(res, 200, inviteAction[2] === 'accept'
        ? hub.acceptInvite(req, inviteAction[1], body) : hub.declineInvite(req, inviteAction[1]));
    }
    const connJob = /^\/api\/connections\/([^/]+)\/jobs$/.exec(p);
    if (connJob && req.method === 'POST') return send(res, 201, hub.startJobFromConnection(req, connJob[1], body));
    const promptGet = /^\/api\/jobs\/([^/]+)\/paste-prompt$/.exec(p);
    if (promptGet && req.method === 'GET') return send(res, 200, hub.pastePrompt(req, promptGet[1], key, url.searchParams.get('lang')));
    if (jobGet && req.method === 'GET') return send(res, 200, hub.getJob(req, jobGet[1], key));
    if (jobAction && req.method === 'POST') {
      const [, id, action] = jobAction;
      const fn = { accept: () => hub.accept(req, id, body, key), decline: () => hub.decline(req, id, body, key),
        submit: () => hub.submit(req, id, body, key), approve: () => hub.approve(req, id),
        inspect: () => hub.inspect(req, id, body), pay: () => hub.pay(req, id, body),
        refund: () => hub.refund(req, id), revoke: () => hub.revokeLink(req, id),
        'confirm-hold': () => hub.confirmHold(req, id, body), 'ai-draft': () => hub.aiDraft(req, id, body),
        'ai-drafts': () => hub.aiDraft(req, id, body), 'attach-ais': () => hub.attachAis(req, id, body) }[action];
      if (!fn) return send(res, 404, { error: 'unknown action' });
      return send(res, 200, await fn());
    }
    return send(res, 404, { error: 'not found', beta: true });
  } catch (e) {
    return send(res, e.status || 500, { error: e.message, code: e.code || 'error' });
  }
});
if (require.main === module) server.listen(port, () => console.log(`AgentLink hub (beta) on :${port}`, hub.capabilities()));
module.exports = { server, hub };
