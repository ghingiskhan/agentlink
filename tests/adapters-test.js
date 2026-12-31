'use strict';
/* Universal AI connection tests: mock OpenAI-compatible server, BYOK
   encryption, A2A, email/webhook-in, paste floor, human-only preserved. */
const assert = require('assert');
const http = require('http');
const { createHub } = require('../hub/hub.js');
const adapters = require('../hub/adapters.js');

(async () => {
  // Mock OpenAI-compatible provider (also stands in for Ollama/LM Studio).
  let seenAuth = '', seenModel = '';
  const mock = http.createServer((req, res) => {
    let b = ''; req.on('data', c => b += c); req.on('end', () => {
      seenAuth = req.headers.authorization || '';
      seenModel = JSON.parse(b || '{}').model || '';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { content: 'Quote: 38500\nDeliverable draft text.' } }] }));
    });
  });
  await new Promise(r => mock.listen(0, r));
  const base = 'http://127.0.0.1:' + mock.address().port + '/v1';

  const env = { AGENTLINK_SECRET: 'test-secret', AGENTLINK_WEBHOOK_SECRET: 'whsec' };
  const hub = createHub({ memory: true, db: { accounts: [], jobs: [], notifications: [] }, env });
  const req = t => ({ headers: { authorization: 'Bearer ' + t } });
  const A = hub.createAccount({ name: 'A', email: 'a@example.com' });
  const B = hub.createAccount({ name: 'B', email: 'b@example.com' });

  // Every named AI has at least one concrete path; none is "unknown".
  for (const row of adapters.MATRIX) assert(row.paths.length >= 1, row.ai);
  assert(!JSON.stringify(adapters.MATRIX).includes('unknown'));

  // BYOK config: key encrypted at rest, never returned.
  const set = hub.setProvider(req(B.token), { provider: 'custom', baseUrl: base, model: 'mock-1', apiKey: 'sk-test-123' });
  assert.strictEqual(set.provider.keyStored, true);
  assert(!JSON.stringify(set).includes('sk-test-123'));
  const stored = hub.db.accounts.find(a => a.id === B.account.id).provider.encryptedKey;
  assert(stored.startsWith('enc1:') && !stored.includes('sk-test-123'));
  assert.strictEqual(adapters.decryptKey('test-secret', stored), 'sk-test-123');
  // Presets resolve without storing keys.
  assert.strictEqual(adapters.resolveConfig({ provider: 'ollama' }, {}).baseUrl, 'http://localhost:11434/v1');
  assert.strictEqual(adapters.resolveConfig({ provider: 'deepseek' }, { DEEPSEEK_API_KEY: 'k' }).apiKey, 'k');

  // Job + AI draft via BYOK mock.
  const { job, linkKey } = hub.createJob(req(A.token), { title: 'Brief please', toEmail: 'b@example.com', paid: true, budget: 50000, currency: 'JPY' });
  const draft = await hub.aiDraft(req(B.token), job.id, {});
  assert(draft.draft.includes('38500'));
  assert.strictEqual(seenAuth, 'Bearer sk-test-123');
  assert.strictEqual(seenModel, 'mock-1');
  assert.strictEqual(hub.getJob(req(A.token), job.id).job.status, 'invited'); // draft changes nothing

  // Paste floor works for any consumer app.
  const pp = hub.pastePrompt(req(B.token), job.id, null, 'en');
  assert(pp.prompt.includes('Brief please') && pp.prompt.includes('Budget cap: 50000'));

  // Email/webhook-in quote, then human-only approval still enforced.
  const quoted = hub.inbound({ headers: { 'x-agentlink-secret': 'whsec' } }, { jobId: job.id, linkKey, text: 'quote 38,500' });
  assert.strictEqual(quoted.job.status, 'quoted');
  const aiTok = hub.createAiToken(req(A.token)).aiToken;
  assert.throws(() => hub.approve(req(aiTok), job.id), /human-only/);
  hub.approve(req(A.token), job.id);
  const sub = hub.inbound({ headers: { 'x-agentlink-secret': 'whsec' } }, { jobId: job.id, linkKey, text: 'submit Final text' });
  assert.strictEqual(sub.job.status, 'submitted');
  assert.throws(() => hub.inbound({ headers: {} }, { jobId: job.id, linkKey, text: 'decline' }), /secret/);

  // A2A tasks/send + tasks/get.
  const sent = hub.a2a(req(A.token), { jsonrpc: '2.0', id: 1, method: 'tasks/send',
    params: { toEmail: 'b@example.com', message: { parts: [{ type: 'text', text: 'Schedule a cafe meetup' }] } } });
  assert.strictEqual(sent.result.status.state, 'submitted');
  const got = hub.a2a(req(B.token), { jsonrpc: '2.0', id: 2, method: 'tasks/get', params: { id: sent.result.id } });
  assert.strictEqual(got.result.status.state, 'submitted');
  const card = adapters.agentCard('https://example.com');
  assert(card.skills.length === 3 && card.url.endsWith('/a2a'));

  mock.close();
  console.log('adapters-test: all assertions passed');
})().catch(e => { console.error(e); process.exit(1); });
