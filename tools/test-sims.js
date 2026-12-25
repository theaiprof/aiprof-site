/* Runs every path of every engine-based simulation and checks the design rules.
   Usage: node tools/test-sims.js [sim-folder ...]   (default: all folders with config.js) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', 'simulations');
const dirs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(root).filter(d => fs.existsSync(path.join(root, d, 'config.js')));
let fail = 0;
for (const d of dirs) {
  const ctx = { console, Math, JSON, Object, Array, String, Number }; ctx.globalThis = ctx; vm.createContext(ctx);
  for (const p of [path.join(root, d, 'model.js'), path.join(root, d, 'config.js'), path.join(root, '..', 'teacher-src', 'simulations', d, 'teach.js')]) { if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: p }); }
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'sim-engine.js'), 'utf8'), ctx);
  const S = ctx.SIM, E = ctx.SimEngine.core(S), errs = [];
  for (const L of ['UG', 'PG']) {
    const st = E.stats(L), ls = E.levers(L);
    st.all.forEach(x => {
      S.compare.forEach(m => { if (!isFinite(m.get(x.r))) errs.push(`${L} non-finite ${m.l} at ${JSON.stringify(x.c)}`); });
      if (S.verdicts.indexOf(x.r.verdict.title) < 0) errs.push(`${L} unknown verdict ${x.r.verdict.title}`);
      (x.r.interactions || []).forEach(i => { if (!i.t) errs.push(`${L} interaction without text: ${i.id}`); });
    });
    if (st.topCount < 1) errs.push(`${L}: no path reaches the top verdict`);
    if (st.topCount > 3) errs.push(`${L}: ${st.topCount} paths reach the top verdict (want 1-3)`);
    const scores = st.all.map(x => x.r.score).sort((a, b) => b - a);
    if (scores[0] === scores[1]) errs.push(`${L}: best score is tied`);
    ls.forEach(l => {
      if (!S.why[l.id]) errs.push(`missing why.${l.id}`); else l.opts.forEach(o => { if (!S.why[l.id].opts[o.k]) errs.push(`missing why.${l.id}.${o.k}`); });
      if (S.teach && !S.teach.levers[l.id]) errs.push(`missing teach.levers.${l.id}`);
      const imp = st.impact[l.id];
      if (imp.every(o => o.top === 0) && L === 'UG') errs.push(`${L}: lever ${l.id} has no option in a top-2 path`);
    });
    console.log(`${d} ${L}: ${st.n} paths, top verdict on ${st.topCount}; best ${JSON.stringify(st.best.c)} = ${st.best.r.verdict.title} (${S.compare.map(m => m.l + ' ' + m.fmt(m.get(st.best.r))).join(', ')})`);
    console.log('   verdicts: ' + S.verdicts.filter(v => st.dist[v]).map(v => `${v} ${st.dist[v]}`).join(' · '));
  }
  const fired = new Set([...Object.keys(E.stats('UG').ix), ...Object.keys(E.stats('PG').ix)]);
  if (!S.teach) console.log('  (teacher-src/ not present: teaching-note checks skipped)');
  else S.teach.interactions.forEach(i => { if (!fired.has(i.id)) errs.push(`interaction ${i.id} never fires`); });
  if (S.teach) fired.forEach(id => { if (!S.teach.interactions.some(i => i.id === id)) errs.push(`interaction ${id} fires but is not in the teaching note`); });
  if (errs.length) { fail++; console.log('  FAIL\n   - ' + [...new Set(errs)].slice(0, 20).join('\n   - ')); } else console.log('  OK');
}
process.exit(fail ? 1 : 0);
