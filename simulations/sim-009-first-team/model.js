/* SIM-009 First Team: rule-based model of a six-person support team over one quarter. Effects follow the
   direction of well-established findings (goal-setting, expectancy, feedback, conflict handling, situational
   leadership, equity theory); sizes are illustrative, not empirical estimates. Fictional people. MIT licence. */
(function(root){
  var E = {
    goals:{A:[0, 0, 0], B:[12, 4, 0], C:[6, -8, 1]},
    reward:{A:[4, -6, 0], B:[8, 6, 0], C:[2, 8, 0]},
    feedback:{A:[0, -3, 0], B:[8, 8, 0], C:[5, -6, 1]},
    conflict:{A:[-4, -8, 0], B:[3, 6, 0], C:[1, -4, 0]},
    style:{A:[2, -6, 0], B:[6, 6, 0], C:[-6, 0, 0]},
    equity:{A:[-4, -10, 0], B:[0, 2, 0], C:[2, 4, 0]}
  };
  function sim(c, level){
    var pg = level === 'PG', perf = 100, eng = 60, stress = 0, quit = 0, ix = [], cost = 0;
    var keys = pg ? ['goals', 'reward', 'feedback', 'conflict', 'style', 'equity'] : ['goals', 'reward', 'feedback', 'conflict'];
    var parts = {};
    keys.forEach(function(k){ var e = E[k][c[k]]; perf += e[0]; eng += e[1]; stress += e[2]; parts[k] = e; });
    function add(id, bad, dp, de, ds, dq){ ix.push({id:id, bad:bad, dp:dp, de:de}); perf += dp; eng += de; stress += ds || 0; quit += dq || 0; }
    if (c.goals === 'B' && c.feedback === 'B') add('goals-feedback', false, 6, 2);
    if (c.goals === 'C' && c.feedback === 'C') add('burnout', true, -8, -10, 1, 1);
    if (c.reward === 'A' && c.feedback === 'C') add('sabotage', true, -6, -6);
    if (c.reward === 'B' && c.conflict === 'A') add('free-rider', true, -4, -5);
    if (c.reward === 'B' && c.conflict === 'B') add('cohesion', false, 4, 4);
    if (c.goals === 'A' && c.reward === 'A') add('what-counts', true, -3, -2);
    if (c.goals === 'C' && c.reward === 'A') add('shortcuts', true, -5, -3);
    if (c.reward === 'C' && c.feedback === 'B') add('growth', false, 1, 3);
    if (pg){
      if (c.style === 'C' && c.goals === 'A') add('drift', true, -6, -3);
      if (c.style === 'B' && c.feedback === 'B') add('coaching', false, 3, 2);
      if (c.style === 'A' && c.feedback === 'C') add('micromanaged', true, -3, -6);
      if (c.equity === 'C'){ cost = 2.4; ix.push({id:'pay-match', bad:true}); }
      if (c.equity === 'B' && c.conflict === 'B') add('fair-process', false, 2, 3);
    }
    var risk = [['Divya', 'a high performer: rivals keep calling her']];
    if (pg && c.equity === 'A'){ risk.push(['Meera', 'found out a new hire is paid 15% more, and nobody explained why']); risk.push(['Arjun', 'same discovery; he is already interviewing']); }
    if (pg && c.style === 'A') risk.push(['Meera', 'six years in and supervised like a trainee']);
    if (c.conflict === 'C') risk.push(['Rohan', 'the rota was imposed and went against him']);
    if (c.conflict === 'A') risk.push(['Meera', 'the shift dispute with Rohan was never settled']);
    eng = Math.max(0, Math.min(100, eng));
    if (stress >= 2) risk.push(['Kavya', 'burnt out by impossible targets watched in public']);
    if (eng < 50) risk.push(['Tenzin', 'quietly disengaged: the team no longer feels worth the effort']);
    if (eng < 40) risk.push(['Arjun', 'thinks the team is going nowhere']);
    if (eng >= 75) risk.shift();
    var by = {}, order = []; risk.forEach(function(x){ if (by[x[0]]) by[x[0]] += '; also ' + x[1]; else { by[x[0]] = x[1]; order.push(x[0]); } });
    risk = order.map(function(n){ return [n, by[n]]; });
    quit = Math.min(6, risk.length);
    var score = perf + 0.8 * eng - 12 * quit - cost * 4;
    return {m:{risk:risk, perf:perf, eng:eng, quit:quit, stress:stress, cost:cost, score:score, parts:parts}, ix:ix};
  }
  root.TEAM = {E:E, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
