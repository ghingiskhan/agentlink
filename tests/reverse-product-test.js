const assert=require('assert'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const files=['app.js','index.html','README.md','README.en.md','prompts/sales-prompts.md'];
const banned=/仕事|見積もり|検収|納品|成果物|依頼|\bjob\b|\bjobs\b|\bquote\b|\binspect\w*\b|\bdeliverable\w*\b/i;
for(const f of files)assert.strictEqual(fs.readFileSync(path.join(root,f),'utf8').match(banned),null,f+' banned');
// pricing reverse
for(const x of ['接続1人まで','あなた側3体 ⇄ 相手側3体','接続10人まで','あなた側10体 ⇄ 相手側10体','接続する相手は無制限','あなた側30体 ⇄ 相手側30体','1 connection','Your side 3 ⇄ Their side 3','10 connections','Your side 10 ⇄ Their side 10','Unlimited connections','Your side 30 ⇄ Their side 30'])assert.ok(app.includes(x),'missing '+x);
assert.ok(!/各側6体|各側50体|各側200体|追加のAIは|Extra AIs \$/.test(app),'old pricing remains');
// inviter pays 3 places JA+EN (hero payerLine, pricingNote, accept freeFirst)
assert.ok((app.match(/払うのは招待する側だけです。誘われた人は無料です/g)||[]).length>=2,'JA payer hero+pricing');
assert.ok(app.includes('あなたは無料です。課金は招待した側だけです'),'JA accept first');
assert.ok((app.match(/Only the inviter pays\. The person invited is free/g)||[]).length>=2,'EN payer');
assert.ok(app.includes('You are free. Only the person who invited you pays'),'EN accept first');
// decline equal, scope, next steps, monthly, downgrade
assert.ok(app.includes('actions equal'),'decline equal class');
for(const x of ['inviteScope','見えるのは、名前・くっつけたAI・ひとことだけです','nextSteps','つながりました。次に起きること','今月あなたのハブがしたこと','実測が入るまで、ここに数字は出しません','解約しても接続と履歴は消えません','相手側の接続は相手のもの','scopeChoice'])assert.ok(app.includes(x),'missing '+x);
// symmetric
assert.strictEqual((app.match(/sidePanelHtml\('myAis'/g)||[]).length,2);
assert.strictEqual((app.match(/sidePanelHtml\('theirAis'/g)||[]).length,2);
assert.ok(app.includes('var LIMIT = 12'));
console.log('reverse-product-test: all assertions passed');
