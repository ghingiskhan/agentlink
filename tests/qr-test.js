'use strict';
const assert = require('assert');
const QR = require('../qr.js');
// HELLO WORLD, ECC M, mask 0: matrix verified identical to a reference
// encoder and decodable by OpenCV (checked during development).
const m = QR.buildMatrix('HELLO WORLD');
assert.strictEqual(m.version, 1);
assert.strictEqual(m.size, 21);
assert.strictEqual(m.modules[0].join(''), '111111100110101111111');
assert.strictEqual(m.modules[8].join(''), '101010100101000010010');
assert.strictEqual(m.modules[20].join(''), '111111101101101100111');
const invite = QR.buildMatrix('https://ghingiskhan.github.io/agentlink/#i=' + 'Ab3-_xY9'.repeat(17));
assert.ok(invite && invite.version <= 10);
assert.strictEqual(QR.buildMatrix('x'.repeat(300)), null); // too long: UI falls back to link/email
console.log('qr-test: all assertions passed');
