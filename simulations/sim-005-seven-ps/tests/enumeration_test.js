// Enumerates all 6,561 paths (3 positionings × 3^7 mixes) through the engine embedded in play.html.
const fs=require('fs'), path=require('path'), assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','play.html'),'utf8');
eval(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]);
const S=globalThis.SIM005, A=S.all();
assert.strictEqual(A.length,6561);
const top=A.filter(a=>a.v.title==='One Promise, Kept Seven Ways');
assert.strictEqual(top.length,1,'exactly one path reaches the top verdict');
assert.strictEqual(top[0].pos,'coach');
const maxProfit=Math.max(...A.map(a=>a.r.profit));
assert.strictEqual(top[0].r.profit,maxProfit,'the coherent, distinct mix is also the most profitable');
// a perfectly coherent copy of an incumbent is still a copy
['value','luxe'].forEach(k=>{ const best=S.PS.map(p=>p.opts.find(o=>o.fit[k]===2).id); const r=S.evaluate(k,best); assert.strictEqual(r.fit,14); assert.ok(r.contested); assert.ok(r.profit<0); });
// display order in play.html never puts the coaching option in the same slot every time
const order=JSON.parse(html.match(/var ORDER=(\[\[[\s\S]*?\]\]);/)[1].replace(/'/g,'"'));
const slots=order.map((o,i)=>o.indexOf(S.PS[i].opts.find(x=>x.fit.coach===2).id));
assert.ok(new Set(slots).size>1,'golden options are not all in one position');
// no exploit: pricing a segment above its willingness to pay collapses membership
assert.ok(S.evaluate('value',['pr-a','pc-c','pl-a','pm-a','pe-a','ph-a','ps-a']).members<S.SEG.value*0.05);
const counts={}; A.forEach(a=>counts[a.v.title]=(counts[a.v.title]||0)+1);
console.log('SIM-005 OK: 6,561 paths, one top path; distribution', counts);
