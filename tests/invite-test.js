'use strict';
const assert = require('assert');
const C = require('../core.js');

// invite pending, both sides' AIs attached
const inv = C.createInvite({ fromName: 'Wasim', fromAis: ['Muse', 'ChatGPT'],
  toName: 'Nasim', toAis: ['Claude'], email: 'Nasim@Example.com', message: 'つながろう' });
assert.strictEqual(inv.status, 'pending');
assert.deepStrictEqual(inv.from.ais, ['Muse', 'ChatGPT']);
assert.strictEqual(inv.email, 'nasim@example.com');

// compact link round-trip (QR-sized)
const enc = C.encodeInvite(inv);
const dec = C.decodeInvite(enc);
assert.strictEqual(dec.id, inv.id);
assert.strictEqual(dec.from.name, 'Wasim');
assert.deepStrictEqual(dec.to.ais, ['Claude']);
assert.strictEqual(dec.status, 'pending');
console.log('invite link payload chars:', enc.length);

// accept -> persistent connection, counterpart can add AIs
const conn = C.acceptInvite(dec, { name: 'Nasim', ais: ['Claude', 'Gemini'] });
assert.strictEqual(conn.kind, 'connection');
assert.strictEqual(conn.status, 'accepted');
assert.deepStrictEqual(conn.from.ais, ['Muse', 'ChatGPT']);
assert.deepStrictEqual(conn.to.ais, ['Claude', 'Gemini']);
assert.throws(() => C.acceptInvite({ ...inv, status: 'declined' }, {}), /not pending/);
assert.strictEqual(C.declineInvite(inv, {}).status, 'declined');

// job starts from connection, prefilled both sides, either starter
const job = C.startJobFromConnection(conn, { title: '案内文を1枚に', paid: false });
assert.strictEqual(job.connectionId, conn.id);
assert.deepStrictEqual(job.from.ais, ['Muse', 'ChatGPT']);
assert.deepStrictEqual(job.to.ais, ['Claude', 'Gemini']);
assert.strictEqual(job.referralEligible, true);
const job2 = C.startJobFromConnection(conn, { title: '逆向き', starter: 'to' });
assert.strictEqual(job2.from.name, 'Nasim');
assert.deepStrictEqual(job2.to.ais, ['Muse', 'ChatGPT']);
assert.throws(() => C.startJobFromConnection(inv, { title: 'x' }), /accepted connection/);

// referral only at first job completion, both sides, once
let j = C.accept(job, { ais: ['Claude'] });
j = C.submit(j, { text: 'done' });
assert.strictEqual(j.referral, null);
j = C.inspect(j, true);
assert.ok(j.referral && j.referral.both.connectionSlots === 2);
const conn2 = C.noteConnectionJobCompleted(conn, j);
assert.ok(conn2.firstJobCompletedAt && conn2.referral.both.connectionSlots === 2);
const conn3 = C.noteConnectionJobCompleted(conn2, j);
assert.strictEqual(conn3.firstJobCompletedAt, conn2.firstJobCompletedAt);
const later = C.startJobFromConnection(conn2, { title: '2件目' });
assert.strictEqual(later.referralEligible, false);

console.log('invite-test: all assertions passed');
