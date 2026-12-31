/* QA: (1) no job wording in user-facing copy, (2) symmetric sides. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const files = ['app.js', 'index.html', 'README.md', 'README.en.md', 'prompts/sales-prompts.md'];
const banned = /仕事|見積もり|検収|納品|成果物|依頼|\bjob\b|\bjobs\b|\bquote\b|\binspect\w*\b|\bdeliverable\w*\b/i;
for (const f of files) {
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  const hit = text.match(banned);
  assert.strictEqual(hit, null, f + ' contains banned wording: ' + (hit && hit[0]));
}
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
assert.strictEqual((app.match(/sidePanelHtml\('myAis'/g) || []).length, 2, 'own panel home+invite');
assert.strictEqual((app.match(/sidePanelHtml\('theirAis'/g) || []).length, 2, 'counterpart panel home+invite');
assert.ok(app.includes('var LIMIT = 12'), 'single shared limit');
assert.ok(!/LIMIT_YOU|LIMIT_THEM|myLimit|theirLimit/.test(app), 'no per-side limits');
const core = require(path.join(root, 'core.js'));
const twelve = ['Claude','ChatGPT','Gemini','Grok','DeepSeek','Mistral','Perplexity','Copilot','Meta AI','Muse','Ollama / LM Studio','Other'];
const inv = core.createInvite({ fromName: 'A', fromAis: twelve, toName: 'B', toAis: twelve });
assert.strictEqual(inv.from.ais.length, 12, 'own side attaches 12');
assert.strictEqual(inv.to.ais.length, 12, 'counterpart side attaches 12');
assert.deepStrictEqual(inv.from.aiAttachments.map(a => a.roles),
  inv.to.aiAttachments.map(a => a.roles), 'identical roles both sides');
const conn = core.acceptInvite(inv, { name: 'B', ais: twelve });
assert.strictEqual(conn.from.ais.length, conn.to.ais.length, 'equal counts after accept');
console.log('copy-symmetry-test: all assertions passed');
