// Full enumeration of all 81 decision paths (3^4) through the engine embedded in play.html.
// Checks: one unique top verdict, no single option sufficient for it, interaction penalties fire,
// overbooking behaves as theory predicts, verdict table covers every tier combination.
const fs=require('fs'), path=require('path'), assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','play.html'),'utf8');
eval(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]);
const S=globalThis.SIM003, A=S.all();
assert.strictEqual(A.length,81);
const top=A.filter(a=>a.v.title==='Haveli of the Year');
assert.deepStrictEqual(top.map(a=>a.path),['BABB'],'exactly one path reaches the top verdict');
const g=top[0].r;
A.forEach(a=>{ if(a.path!=='BABB'){ assert.ok(a.r.profit<g.profit || a.r.experience<g.experience, a.path+' must not dominate the golden path'); }});
// every result maps to a defined verdict
A.forEach(a=>assert.ok(a.v.title && a.v.line));
// interaction checks
const r=k=>S.run({d1:k[0],d2:k[1],d3:k[2],d4:k[3]});
assert.ok(r('BAAB').walked>0 && r('BAAB').interactions.includes('overbook-walks'),'overbooking with fenced (low no-show) pricing walks guests');
assert.strictEqual(r('CAAB').walked,0,'overbooking with high no-show OTA pricing walks nobody');
assert.ok(r('BBBB').interactions.includes('corporate-displacement'));
assert.ok(r('BACB').interactions.includes('tents-underused'));
assert.ok(r('BABC').interactions.includes('outsourced-experiences') && r('BABC').experience < g.experience-15);
// money is conserved: revenue - cost = profit on every path
A.forEach(a=>assert.ok(Math.abs(a.r.revenue-a.r.cost-a.r.profit)<1e-6));
const counts={}; A.forEach(a=>counts[a.v.title]=(counts[a.v.title]||0)+1);
console.log('SIM-003 OK: 81 paths, unique top path BABB; verdict distribution', counts);
