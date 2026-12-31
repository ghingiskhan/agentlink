'use strict';
/* Multi-AI: several own AIs + several counterpart AIs on one job,
   roles enforced, parallel drafts collected, humans keep approve/inspect. */
const assert = require('assert');
const http = require('http');
const core = require('../core.js');
const { createHub } = require('../hub/hub.js');

(async () => {
  // Core: multi-AI creation both sides, legacy arrays in sync.
  let job = core.createJob({ title: 'Brief', paid: true, budget: 50000,
    fromName: 'A', toName: 'B',
    fromAis: ['Claude', { name: 'ChatGPT', roles: ['review'] }, 'GrokBot'],
    toAis: [{ name: 'Gemini', roles: ['draft'] }, 'DeepSeek', { name: 'Mistral', roles: ['quote', 'submit'] }] });
  assert.deepStrictEqual(job.from.ais, ['Claude', 'ChatGPT', 'GrokBot']);
  assert.deepStrictEqual(job.to.ais, ['Gemini', 'DeepSeek', 'Mistral']);
  assert.strictEqual(job.from.aiAttachments[1].roles.join(), 'review');
  // Link round-trip keeps attachments.
  const back = core.decodeJob(core.encodeJob(job));
  assert.strictEqual(back.to.aiAttachments.length, 3);
  // Role permissions: draft-only AI cannot quote; quote-role AI can.
  assert.throws(() => core.accept(job, { quote: 38500, byAi: 'Gemini' }), /lacks role quote/);
  assert.throws(() => core.accept(job, { quote: 38500, byAi: 'UnknownAI' }), /not attached/);
  job = core.accept(job, { quote: 38500, byAi: 'Mistral' });
  assert.strictEqual(job.status, 'quoted');
  job = core.approveAmount(job); // human
  assert.throws(() => core.submit(job, { text: 'x', byAi: 'Gemini' }), /lacks role submit/);
  job = core.submit(job, { text: 'done', byAi: 'Mistral' });
  job = core.inspect(job, true); // human
  assert.strictEqual(job.status, 'completed');
  // Attach more later, roles update in place.
  job = core.attachAis(job, 'from', [{ name: 'ChatGPT', roles: ['draft', 'review'] }, 'Gemini']);
  assert.strictEqual(job.from.aiAttachments.length, 4);
  assert.deepStrictEqual(job.from.aiAttachments[1].roles, ['draft', 'review']);

  // Hub: parallel drafts from several providers (mock counts concurrency).
  let inFlight = 0, maxInFlight = 0;
  const mock = http.createServer((req, res) => {
    let b = ''; req.on('data', c => b += c); req.on('end', () => {
      const model = JSON.parse(b || '{}').model || '';
      inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
      setTimeout(() => { inFlight--;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ choices: [{ message: { content: 'draft from ' + model } }] }));
      }, 60);
    });
  });
  await new Promise(r => mock.listen(0, r));
  const base = 'http://127.0.0.1:' + mock.address().port + '/v1';
  const hub = createHub({ memory: true, db: { accounts: [], jobs: [], notifications: [] },
    env: { AGENTLINK_SECRET: 's' } });
  const req = t => ({ headers: { authorization: 'Bearer ' + t } });
  const A = hub.createAccount({ name: 'A', email: 'a@x.com' });
  const B = hub.createAccount({ name: 'B', email: 'b@x.com' });
  // B attaches three providers at once.
  for (const m of ['m1', 'm2', 'm3']) {
    hub.setProvider(req(B.token), { provider: 'custom', name: 'AI-' + m, baseUrl: base, model: m, apiKey: 'k' });
  }
  const { job: hj } = hub.createJob(req(A.token), { title: 'Brief', toEmail: 'b@x.com',
    fromAis: ['Claude', 'ChatGPT'], toAis: ['AI-m1', 'AI-m2', 'AI-m3'] });
  assert.strictEqual(hj.from.aiAttachments.length, 2);
  assert.strictEqual(hj.to.aiAttachments.length, 3);
  const out = await hub.aiDraft(req(B.token), hj.id, {});
  assert.strictEqual(out.drafts.length, 3);
  assert(out.drafts.every(d => d.text.startsWith('draft from')));
  assert.strictEqual(maxInFlight, 3, 'providers must run in parallel');
  assert.strictEqual(hub.getJob(req(A.token), hj.id).job.drafts.length, 3);
  assert.strictEqual(hub.getJob(req(A.token), hj.id).job.status, 'invited'); // drafts change nothing
  // Sender side can also run its AIs; attach-ais own-side only.
  const att = hub.attachAis(req(A.token), hj.id, { ais: [{ name: 'Gemini', roles: ['review'] }] });
  assert.strictEqual(att.attached.length, 3);
  assert.throws(() => hub.attachAis(req(A.token), hj.id, { side: 'to', ais: ['Claude'] }), /own side/);
  // AI token still cannot approve/inspect/pay.
  const aiTok = hub.createAiToken(req(A.token)).aiToken;
  assert.throws(() => hub.approve(req(aiTok), hj.id), /human-only/);
  assert.strictEqual(hub.capabilities().multiAi.parallelDrafts, true);
  mock.close();
  console.log('multi-ai-test: all assertions passed');
})().catch(e => { console.error(e); process.exit(1); });
