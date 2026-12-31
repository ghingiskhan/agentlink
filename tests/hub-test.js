'use strict';
/* Hub tests: state machine, auth scopes, blank quote, payment gating.
   Fake Stripe injected; no network, no keys. Run: node tests/hub-test.js */
const assert = require('assert');
const { createHub } = require('../hub/hub.js');
const { createStripe, toMinor } = require('../hub/stripe.js');

const calls = [];
const fakeStripe = {
  configured: true, testMode: true,
  async createHold(o) { calls.push(['hold', o]); return { id: 'cs_test_1', url: 'https://checkout.example/cs_test_1', payment_intent: 'pi_test_1' }; },
  async capture(id) { calls.push(['capture', id]); return { status: 'succeeded' }; },
  async cancelHold(id) { calls.push(['cancel', id]); return { status: 'canceled' }; },
  async refund(id) { calls.push(['refund', id]); return { status: 'succeeded' }; }
};
const req = t => ({ headers: t ? { authorization: 'Bearer ' + t } : {} });
const throws = async (fn, status) => { try { await fn(); } catch (e) { assert.strictEqual(e.status, status, e.message); return e; } assert.fail('expected throw ' + status); };

(async () => {
  assert.throws(() => createStripe({ STRIPE_SECRET_KEY: 'sk_live_x' }), /test key/);
  assert.strictEqual(toMinor(38500, 'JPY'), 38500);
  assert.strictEqual(toMinor(10.5, 'USD'), 1050);

  const hub = createHub({ memory: true, stripe: fakeStripe, env: { AGENTLINK_WEBHOOK_SECRET: 's3cret' } });
  assert.strictEqual(hub.capabilities().beta, true);
  assert.strictEqual(hub.capabilities().charging, false);

  const A = hub.createAccount({ name: 'Wasim', email: 'a@example.com' });
  const B = hub.createAccount({ name: 'Misaki', email: 'b@example.com', webhookUrl: 'https://example.com/hook' });
  await throws(() => hub.createAccount({ name: 'X', email: 'a@example.com' }), 409);
  await throws(() => hub.listJobs(req()), 401);
  await throws(() => hub.listJobs(req('bogus')), 401);
  hub.updateMe(req(B.token), { stripeAccountId: 'acct_test123' });
  const bAi = hub.createAiToken(req(B.token)).aiToken;
  const aAi = hub.createAiToken(req(A.token)).aiToken;

  // Paid job to known counterpart: notified, no hand-carried link needed
  const { job, linkKey } = hub.createJob(req(A.token),
    { title: '展示会の案内文をA4 1枚に', toEmail: 'b@example.com', paid: true, budget: 50000, currency: 'JPY' });
  assert.ok(hub.db.notifications.some(n => n.accountId === B.account.id && n.event === 'job_received'));
  assert.strictEqual(hub.listJobs(req(bAi)).jobs.length, 1);

  // Blank quote via AI token must never become budget
  await throws(() => hub.accept(req(bAi), job.id, { quote: '' }), 422);
  await throws(() => hub.accept(req(bAi), job.id, {}), 422);
  assert.strictEqual(hub.getJob(req(A.token), job.id).job.quote, null);

  // Counterpart AI quotes; requester AI cannot approve (human-only)
  hub.accept(req(bAi), job.id, { quote: 38500, note: 'できます' });
  await throws(() => hub.approve(req(aAi), job.id), 403);
  await throws(() => hub.submit(req(bAi), job.id, { text: 'early' }), 409); // before approval
  const approved = hub.approve(req(A.token), job.id);
  assert.strictEqual(approved.feeBreakdown.fee, 1925);
  assert.strictEqual(approved.feeBreakdown.net, 36575);

  // Payment hold, then release only after human inspection
  const paid = await hub.pay(req(A.token), job.id, {});
  assert.strictEqual(paid.job.payment.status, 'checkout_open');
  await throws(() => hub.pay(req(A.token), job.id, {}), 409);
  await throws(() => hub.confirmHold({ headers: {} }, job.id, {}), 401);
  hub.confirmHold({ headers: { 'x-agentlink-secret': 's3cret' } }, job.id, { paymentIntentId: 'pi_test_1' });
  hub.submit(req(bAi), job.id, { text: '納品です', link: 'https://example.com/doc' });
  await throws(() => hub.inspect(req(aAi), job.id, { approve: true }), 403);
  assert.ok(!calls.some(c => c[0] === 'capture'), 'no capture before human inspection');
  const done = await hub.inspect(req(A.token), job.id, { approve: true });
  assert.strictEqual(done.job.status, 'completed');
  assert.strictEqual(done.job.payment.status, 'released');
  assert.ok(calls.some(c => c[0] === 'capture' && c[1] === 'pi_test_1'));
  assert.ok(done.job.audit.length >= 5);

  // MCP: tools exist, human-only tools do not
  const tools = await hub.mcp(req(bAi), { jsonrpc: '2.0', id: 1, method: 'tools/list' });
  const names = tools.result.tools.map(t => t.name);
  assert.ok(names.includes('submit_deliverable') && !names.some(n => /approve|inspect|pay/.test(n)));
  await throws(() => hub.mcp(req(bAi), { method: 'tools/call', params: { name: 'approve_amount', arguments: {} } }), 404);

  // Link expiry / revocation
  const j2 = hub.createJob(req(A.token), { title: '予定調整', toName: '友達', linkDays: 1 });
  assert.ok(hub.getJob(req(), j2.job.id, j2.linkKey).job.id);
  await throws(() => hub.getJob(req(), j2.job.id, 'wrong'), 403);
  hub.revokeLink(req(A.token), j2.job.id);
  await throws(() => hub.getJob(req(), j2.job.id, j2.linkKey), 410);
  const j3 = hub.createJob(req(A.token), { title: '期限切れ', toName: '友達' });
  hub.db.jobs.find(j => j.id === j3.job.id).linkExpiresAt = new Date(Date.now() - 1000).toISOString();
  await throws(() => hub.getJob(req(), j3.job.id, j3.linkKey), 410);

  // Unpaid job: AI accept creates no quote; refund path on held payment
  const j4 = hub.createJob(req(A.token), { title: '無料の相談', toEmail: 'b@example.com' });
  const acc = hub.accept(req(bAi), j4.job.id, {});
  assert.strictEqual(acc.job.quote, null);
  await throws(() => hub.pay(req(A.token), j4.job.id, {}), 409);

  // Stripe unconfigured: gated 503, state unchanged
  const hub2 = createHub({ memory: true, env: {} });
  const a2 = hub2.createAccount({ name: 'A', email: 'a2@example.com' });
  const b2 = hub2.createAccount({ name: 'B', email: 'b2@example.com' });
  hub2.updateMe(req(b2.token), { stripeAccountId: 'acct_x1' });
  const jj = hub2.createJob(req(a2.token), { title: 'x', toEmail: 'b2@example.com', paid: true, currency: 'JPY' }).job;
  hub2.accept(req(b2.token), jj.id, { quote: 1000 });
  hub2.approve(req(a2.token), jj.id);
  await throws(() => hub2.pay(req(a2.token), jj.id, {}), 503);
  assert.strictEqual(hub2.getJob(req(a2.token), jj.id).job.payment.status, 'none');

  console.log('hub-test: all assertions passed');
})().catch(e => { console.error(e); process.exit(1); });
