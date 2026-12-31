/* Flow test: invite link -> counterpart opens -> quote -> human approves
   amount -> submit -> human inspects -> completed + referral for both.
   Run: node tests/flow-test.js */
'use strict';
const assert = require('assert');
const C = require('../core.js');

// 1. Creator makes the ask. Deadline/budget may stay undecided.
let job = C.createJob({
  type: 'work', paid: true, fromName: 'Wasim', fromAis: ['Muse', 'GrokBot'],
  toName: 'Tanaka', toAi: 'Claude',
  title: '展示会の案内文を1枚にまとめてほしい',
  detail: '材料は添付のメモ。A4 1枚。',
  deadline: '2027-01-10', budget: 50000, currency: 'JPY',
  deliverable: 'A4 1枚のPDF'
});
assert.strictEqual(job.status, 'invited');
assert.deepStrictEqual(job.from.ais, ['Muse', 'GrokBot'], 'several AIs at once');

// 2. The link carries the whole job; the counterpart sees it pre-registration.
const link1 = 'https://example.github.io/agentlink/#j=' + C.encodeJob(job);
const opened = C.decodeJob(link1.split('#j=')[1]);
assert.strictEqual(opened.title, job.title);
assert.strictEqual(opened.budget, 50000);
assert.strictEqual(C.turnOf(opened, 'Tanaka'), 'you');

// 3. Counterpart accepts with a quote (Japanese text survives the link).
job = C.accept(opened, { ai: 'Claude', quote: 48000, note: '金曜までに送ります' });
assert.strictEqual(job.status, 'quoted');
job = C.decodeJob(C.encodeJob(job));
assert.strictEqual(job.quote.note, '金曜までに送ります');

// Fee breakdown is a labelled proposal: 5% of 48,000 = 2,400, net 45,600.
const fb = C.feeBreakdown(job.quote.amount);
assert.deepStrictEqual([fb.fee, fb.net, fb.proposal], [2400, 45600, true]);

// 4. Human approves the amount. Wrong-state approval must throw.
assert.throws(() => C.inspect(job, true));
job = C.approveAmount(job);
assert.strictEqual(job.status, 'amount_approved');

// 5. Submit, send back once, resubmit, inspect, complete.
job = C.submit(job, { text: '初稿です', link: 'https://example.com/draft.pdf' });
assert.strictEqual(job.status, 'submitted');
job = C.inspect(job, false, '日付が去年のままです');
assert.strictEqual(job.status, 'sent_back');
job = C.submit(job, { text: '直しました', link: 'https://example.com/final.pdf' });
job = C.inspect(job, true);
assert.strictEqual(job.status, 'completed');
assert.ok(job.referral && job.referral.both.connectionSlots === 2,
  'referral benefit recorded for both sides at completion');
assert.strictEqual(C.turnOf(job, 'Wasim'), 'done');

// 6. Schedule flow: candidates -> pick -> confirmed + referral.
let s = C.createJob({
  type: 'schedule', fromName: 'Wasim', fromAi: 'Muse', toName: 'Sato',
  title: '明日17時にカフェで', candidates: ['明日 17:00', '明後日 12:30']
});
s = C.decodeJob(C.encodeJob(s));
s = C.accept(s, { ai: 'ChatGPT', picked: '明日 17:00' });
assert.strictEqual(s.status, 'scheduled');
assert.ok(s.referral);

// 7. Decline is a first-class path, no registration needed.
let d = C.createJob({ fromName: 'A', toName: 'B', title: 'x' });
d = C.decline(d, { ai: 'Gemini' });
assert.strictEqual(d.status, 'declined');

// 8. Undecided stays undecided — never invented.
const u = C.createJob({ fromName: 'A', toName: 'B', title: 'y' });
assert.strictEqual(u.deadline, '');
assert.strictEqual(u.budget, null);
assert.strictEqual(C.feeBreakdown(null), null);

// 9. Garbage links are rejected, not guessed.
assert.throws(() => C.decodeJob('not-a-job'));

console.log('flow-test: all assertions passed');
console.log('events:', job.events.map(e => e.action).join(' -> '));

// 10. Default is unpaid: no budget stored, no quote created, accept -> submit.
let free = C.createJob({ title: '田中さんと案内文をまとめたい', budget: 99999 });
assert.strictEqual(free.paid, false);
assert.strictEqual(free.budget, null, 'money never stored unless paid is explicit');
assert.deepStrictEqual(free.from.ais, [], 'no AI selected is fine');
free = C.accept(free, { ais: ['Claude', 'ChatGPT'], quote: 12345 });
assert.strictEqual(free.status, 'accepted');
assert.strictEqual(free.quote, null, 'accepting an unpaid ask creates no amount');
assert.deepStrictEqual(free.to.ais, ['Claude', 'ChatGPT']);
free = C.submit(free, { text: 'できました' });
free = C.inspect(free, true);
assert.strictEqual(free.status, 'completed');
assert.ok(free.referral, 'referral still recorded on unpaid completion');

// 11. Blank quote must never become the budget cap (Nasim accident).
let paid = C.createJob({ paid: true, fromName: 'A', toName: 'B', title: 'x', budget: 50000 });
assert.throws(() => C.accept(paid, { quote: '' }), /quote amount is required/);
assert.throws(() => C.accept(paid, {}), /quote amount is required/);
assert.throws(() => C.accept(paid, { quote: 0 }), /positive/);
assert.throws(() => C.accept(paid, { quote: -100 }), /positive/);
assert.throws(() => C.accept(paid, { quote: 'abc' }), /positive/);
const quoted = C.accept(paid, { quote: 38500 });
assert.strictEqual(quoted.quote.amount, 38500, 'typed quote is what is committed');

// 12. Empty submission is rejected, not silently recorded.
let acc = C.accept(C.createJob({ title: 'y' }), {});
assert.throws(() => C.submit(acc, { text: '', link: '' }), /text or a link/);
assert.throws(() => C.submit(acc, {}), /text or a link/);

// 13. Schedule candidates carry their timezone; unset stays unset.
const sch = C.createJob({ type: 'schedule', title: 'meet', candidates: ['明日 17:00'], timezone: 'Asia/Tokyo' });
assert.strictEqual(C.decodeJob(C.encodeJob(sch)).timezone, 'Asia/Tokyo');
assert.strictEqual(C.createJob({ title: 'z' }).timezone, '');

// 14. No "None" AI is offered or stored; legacy links still decode.
assert.ok(!C.AIS.includes('None'), 'None is not an AI choice');
const legacy = C.decodeJob(C.encodeJob({ v: 1, id: 'jlegacy', status: 'invited',
  from: { name: 'A', ai: 'None', ais: [] }, to: { name: 'B', ai: '', ais: [] },
  title: 'old', events: [] }));
assert.strictEqual(legacy.from.ai, 'None', 'legacy payload preserved for display-layer filtering');
assert.strictEqual(C.createJob({ title: 'w' }).from.ai, '', 'unset AI stored as empty, not a label');

// 15. Activity times render in local time with a timezone label, never bare UTC.
const tokyo = C.formatEventTime('2027-01-01T00:00:00.000Z', 'ja-JP', 'Asia/Tokyo');
assert.ok(tokyo.includes('9:00'), 'UTC midnight is 09:00 in Tokyo, got: ' + tokyo);
assert.ok(/JST|GMT\+9/.test(tokyo), 'timezone label shown, got: ' + tokyo);
const dubai = C.formatEventTime('2027-01-01T00:00:00.000Z', 'en-US', 'Asia/Dubai');
assert.ok(dubai.includes('04:00'), 'UTC midnight is 04:00 in Dubai, got: ' + dubai);
assert.ok(/GST|GMT\+4/.test(dubai), 'timezone label shown, got: ' + dubai);
assert.strictEqual(C.formatEventTime('not-a-date', 'en-US'), '', 'invalid time renders empty');

console.log('flow-test v2 additions: all assertions passed');
