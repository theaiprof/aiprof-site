// Enumerates every intervention portfolio (2^7 = 128; those within the ₹50 lakh budget are scored)
// and checks diagnosis scoring against the answer key.
const fs=require('fs'), path=require('path'), assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','play.html'),'utf8');
eval(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]);
const S=globalThis.SIM004;
const P=S.portfolios();
assert.strictEqual(P.length,54,'feasible portfolios within budget');
const key={}; S.CARDS.forEach(c=>key[c.id]=c.gap);
const sharp=S.diagnosisScore({raw:'Tangibles',weighted:'Reliability'}, key);
assert.deepStrictEqual([sharp.step1,sharp.step2],[2,9]);
const closes=P.filter(p=>S.tiers(sharp,p.r).prescription==='Closes the gap');
assert.deepStrictEqual(closes.map(p=>p.sel.slice().sort().join('+')),['listen+people+promise+standards'],'only the four-gap portfolio closes the gap');
// top verdict needs both a sharp diagnosis and that portfolio
const gold=closes[0].r;
assert.strictEqual(S.verdict(sharp,gold).title,'Root-Cause Surgeon');
assert.notStrictEqual(S.verdict({step1:2,step2:7},gold).title,'Root-Cause Surgeon');
// Step-1 trap: the largest raw gap is not the largest weighted gap
const raw=S.DIMS.slice().sort((a,b)=>(S.BASE[a].P-S.BASE[a].E)-(S.BASE[b].P-S.BASE[b].E))[0];
const w=S.DIMS.slice().sort((a,b)=>(S.BASE[a].P-S.BASE[a].E)*S.BASE[a].w-(S.BASE[b].P-S.BASE[b].E)*S.BASE[b].w)[0];
assert.strictEqual(raw,S.STEP1.raw); assert.strictEqual(w,S.STEP1.weighted); assert.notStrictEqual(raw,w);
// interactions
assert.ok(S.apply(['standards']).weightedGap < S.apply([]).weightedGap+0.05,'standards alone barely help');
assert.ok(S.apply(['campaign']).weightedGap < S.apply([]).weightedGap,'campaign alone widens the gap');
assert.ok(S.apply(['renovate']).weightedGap > S.apply([]).weightedGap - 0.0001,'renovation does not widen');
assert.ok(S.apply([]).weightedGap === S.baseline());
const counts={}; P.forEach(p=>{const t=S.tiers(sharp,p.r).prescription;counts[t]=(counts[t]||0)+1;});
console.log('SIM-004 OK: 54 feasible portfolios, one closes the gap; distribution', counts);
