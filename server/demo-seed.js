/* Builds SQL for a demo class filled with invented students, so the dashboard can be tried before a real class. */
function demoSQL(ownerId, t) {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, q = v => v == null ? 'NULL' : typeof v === 'number' ? v : "'" + String(v).replace(/'/g, "''") + "'", cl = (v, a, b) => Math.max(a, Math.min(b, v)), D = 86400, out = [];
  const C = 9001, sims = [
    { id: 9001, sim: 'SIM-012', max: 50, parts: [['Lineup', 'Reading industry structure', 25], ['Shift', 'Tracing events to forces', 10], ['Gap', 'Sources of advantage', 10], ['Place', 'Competitive position', 5]] },
    { id: 9002, sim: 'SIM-013', max: 40, parts: [['Case 1', 'Defensive moves', 10], ['Case 2', 'Offensive moves', 10], ['Case 3', 'Integration', 10], ['Case 4', 'International entry and CAGE', 10]] },
    { id: 9003, sim: 'SIM-014', max: 500, parts: [['Watch 1', 'Premise shift', 100], ['Watch 2', 'Capex outside the mandate', 100], ['Watch 3', 'Structure blocks the plan', 100], ['Watch 4', 'Leader blocks the plan', 100], ['Watch 5', 'Reading a scare', 100]] }];
  out.push(`INSERT INTO classes(id,teacher_id,name,course,code,created_at,notice_name,sections,groups) VALUES(${C},${ownerId},'DEMO CLASS (invented students)','Business Strategies','DEMXYZ',${t - 30 * D},'Prof. H','A,B','T1,T2,T3,T4')`);
  out.push('INSERT INTO assignments(id,class_id,sim_id,sim_variant,opens_at,due_at,max_attempts,leaderboard,created_at) VALUES ' + sims.map((x, i) => `(${x.id},${C},'${x.sim}','class',${t - (21 - i * 6) * D},${t - (12 - i * 6) * D},5,'${i === 1 ? 'improved' : 'off'}',${t - 25 * D})`).join(','));
  const U = [], M = [], A = [], X = [], RO = []; let aid = 90000;
  for (let i = 1; i <= 30; i++) {
    const n = ('0' + i).slice(-2), id = 9000 + i, sec = i <= 15 ? 'A' : 'B', g = 'T' + (1 + (i - 1) % 4), base = .22 + R() * .5, learn = R() < .2 ? -.01 : .05 + R() * .13;
    U.push(`(${id},'demo${n}@example.com','Demo Student ${n}',${t - 28 * D},${t - Math.floor(R() * 9 * D)})`); RO.push(`(${C},'demo${n}@example.com','Demo Student ${n}','${sec}','${g}')`); M.push(`(${id},${C},${id},'Player${n}','${sec}','${g}',${t - 27 * D})`);
    sims.forEach((x, k) => { if (R() < .08 + k * .1) return; const tries = 1 + Math.floor(R() * (4.6 - k)); for (let a = 1; a <= tries; a++) {
      const at = Math.floor(t - (20 - k * 6) * D + (a - 1) * 1.6 * D + R() * 2 * D); if (at > t) break; const id2 = ++aid; let tot = 0;
      x.parts.forEach((p, j) => { const v = Math.round(cl(base - j * .05 + learn * (a - 1) + (R() - .5) * .3, 0, 1) * p[2]); tot += v; const f = v / p[2]; X.push(`(${id2},${j},${q(p[0])},${q(p[1])},${q(k === 0 ? v + ' of ' + p[2] : k === 1 ? 'Reason: ' + (f > .5 ? 'the best reason' : 'not the best reason') : f > .6 ? 'Caught' : f > .25 ? 'Too late' : j === 4 ? 'Cried wolf' : 'Missed')},${v},${p[2]})`); });
      A.push(`(${id2},${x.id},${id},${a},'demo-${id2}',${at - 900},${at},${480 + Math.floor(R() * 700)},${tot},${x.max},${at > t - (12 - k * 6) * D ? 1 : 0},${at})`); } });
  }
  const ins = (h, l) => { for (let i = 0; i < l.length; i += 90) out.push(h + ' VALUES ' + l.slice(i, i + 90).join(',')); };
  ins('INSERT INTO users(id,email,name,created_at,last_seen)', U); ins('INSERT INTO roster(class_id,email,name,section,tutorial_group)', RO); ins('INSERT INTO members(id,class_id,user_id,nickname,section,tutorial_group,joined_at)', M);
  ins('INSERT INTO attempts(id,assignment_id,member_id,attempt_no,client_key,started_at,finished_at,active_seconds,score,score_max,late,received_at)', A); ins('INSERT INTO decisions(attempt_id,seq,decision,concept,choice,points,points_max)', X);
  return out;
}
if (typeof module !== 'undefined') module.exports = demoSQL;
