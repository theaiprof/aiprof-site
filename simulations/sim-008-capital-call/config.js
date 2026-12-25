/* SIM-008 Capital Call: content and rules for the shared engine. Fictional business and figures (₹ lakh). Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var C = root.CAPCALL, P = C.P;
  function L(x){ return (x < -0.005 ? '−' : '') + '₹' + Math.abs(x).toFixed(2) + ' lakh'; }
  function yrs(x){ return x > 50 ? 'never' : x.toFixed(1) + ' yrs'; }
  var TH = {UG:[8.0, 6.5], PG:[17.0, 14.0]};
  var NAMES = {}; P.projects.forEach(function(p){ NAMES[p.id] = p.n; });
  var IX = {
    'sound-process':'<strong>Sound process.</strong> You used NPV, at the firm’s real cost of capital, on the honest base-case forecast. The right projects for the right reasons.',
    'right-wrong-reasons':'<strong>Right projects, wrong reasons.</strong> You picked well, but with the wrong discount rate or a biased forecast. Next time the same process could pick badly.',
    'irr-small':'<strong>IRR picked the small projects.</strong> Ranking by IRR favours small, quick projects with high percentage returns. Under a budget limit, it left out the solar project, the biggest creator of value in rupees.',
    'payback-short':'<strong>Payback ranked the quick projects first.</strong> The two fastest-paying projects used up the budget, so the solar project, which pays back last but earns most in years 5 to 7, never made the cut. Payback ignores everything after the cut-off.',
    'negative-npv':'<strong>A project that destroys value.</strong> The cold-storage room earns about 10.6% a year, less than the 12% the money costs. It looked good only at a wrong rate or on an optimistic forecast.',
    'hurdle-too-high':'<strong>Hurdle rate set too high.</strong> At 18% the solar project looks unprofitable; at the firm’s true 12% it is the best project on the table.',
    'too-cautious':'<strong>Too cautious a forecast.</strong> Trimming every forecast by 15% made the solar project look like a loser. Pessimism is a bias too.',
    'debt-squeeze':'<strong>Debt squeeze.</strong> In year 1 your projects earn less than the loan instalment needs (debt service cover below 1.25). The bank adds penalties and the family pledges its savings: a real cost.',
    'option-value':'<strong>Option value.</strong> Starting the solar project as a pilot and expanding only if demand proves strong avoided most of the downside, and is worth more than committing in full today.',
    'all-in':'<strong>All in, under uncertainty.</strong> You committed the full ₹40 lakh before knowing whether demand for the bottled range would be strong or weak.',
    'no-p2':'<strong>An option on nothing.</strong> You planned a pilot or a wait for the solar project, but your rule didn’t select it.',
    'overreach':'<strong>Borrowed past what the cash flows can carry.</strong> The extra loan pushed year-1 debt service beyond what the projects earn.',
    'relaxed-rationing':'<strong>Capital rationing relaxed.</strong> Borrowing a little more funded every value-creating project. When good projects exceed the budget, the budget is the problem.'
  };
  function sel(c, level){ return C.sim(Object.assign({rule:'B', rate:'B', fc:'B', fin:'A', commit:'A', limit:'A'}, c), level).m; }
  root.SIM = {
    id:'SIM-008', title:'Capital Call', tag:'Financial Management · Capital budgeting and financing', version:'1.0', resultTag:'Kesar Foods, five years on',
    intro:'<p><strong>Kesar Foods</strong> is a family pickle business in Rajkot. The family has <strong>₹50 lakh</strong> to invest this year, and four proposals on the table. You are the new finance manager. The family will follow your recommendation.</p><div class="tbl"><table><tr><th>Project</th><th class="num">Cost</th><th>Base-case cash inflows, ₹ lakh a year</th></tr>'
      + P.projects.map(function(p){ return '<tr><td>' + p.id + ' ' + p.n + '</td><td class="num">₹' + p.cost + ' lakh</td><td>' + p.cf.join(', ') + ' (' + p.cf.length + ' yrs)</td></tr>'; }).join('')
      + '</table></div><p class="note">The base case is the accounts team’s forecast. The firm’s cost of capital (what its money costs, given the risk of this business) is about 12% a year. All four together would cost ₹1 crore: you can’t do them all.</p>',
    levels:{UG:'Four decisions: which forecast, which discount rate, which decision rule, how to finance. Payback, NPV, IRR, cost of capital, debt and tax shields.', PG:'Adds the size of the capital budget and how to commit to an uncertain project. Capital rationing, real options, debt capacity.'},
    minutes:{UG:'25–35 min', PG:'35–45 min'},
    tierLine:{UG:'Tiers (UG): top = value created ≥ ₹8.0 lakh by a sound process (NPV, 12%, base case) · good ≥ ₹6.5 lakh. Value created = true NPV at 12% of what you build, plus the tax saving on any loan, minus any cost of a debt squeeze.', PG:'Tiers (PG): top = value created ≥ ₹17 lakh by a sound process · good ≥ ₹14 lakh. Value includes option value on the solar project and the cost of any debt squeeze.'},
    verdicts:['Value Builder', 'Good Investments', 'Right Projects, Wrong Reasons', 'Overstretched', 'Played It Safe', 'Value Destroyed', 'Nothing Built'],
    levers:[
      {id:'fc', title:'Which forecast to trust', tag:'Cash-flow forecasting', context:'<p>Three versions of the cash-flow forecasts are on your desk.</p>', opts:[
        {k:'A', t:'The sales team’s forecast', d:'25% above the base case for every project. “We know our market.”'},
        {k:'B', t:'The accounts team’s base case', d:'The figures in the table above.'},
        {k:'C', t:'A conservative cut', d:'15% below the base case, “to be safe”.'}]},
      {id:'rate', title:'The discount rate', tag:'Cost of capital', context:'<p>To compare money now with money later you need a discount rate. Three are suggested.</p>', opts:[
        {k:'A', t:'8%', d:'“That’s what a fixed deposit pays.”'},
        {k:'B', t:'12%', d:'The firm’s cost of capital, worked out by the auditor from the cost of the family’s equity and the bank loan.'},
        {k:'C', t:'18%', d:'“The family won’t touch anything that returns less.”'}]},
      {id:'rule', title:'How you choose projects', tag:'Investment appraisal', context:function(level, c){
        var r = P.rate[c.rate || 'B'], k = P.fc[c.fc || 'B'];
        return '<p>Using your forecast and rate, here is how each project looks. Pick the rule you will use to choose within the budget.</p><div class="tbl"><table><tr><th>Project</th><th class="num">Payback</th><th class="num">IRR</th><th class="num">NPV at ' + Math.round(r * 100) + '%</th></tr>'
          + P.projects.map(function(p){ var cf = p.cf.map(function(x){ return x * k; }); return '<tr><td>' + p.id + ' (₹' + p.cost + 'L)</td><td class="num">' + yrs(C.payback(p.cost, cf)) + '</td><td class="num">' + (C.irr(p.cost, cf) * 100).toFixed(1) + '%</td><td class="num">' + L(C.npv(p.cost, cf, r)) + '</td></tr>'; }).join('') + '</table></div>';
      }, opts:[
        {k:'A', t:'Payback: fastest first', d:'Take projects that pay back within 4 years, quickest first, until the money runs out.'},
        {k:'B', t:'NPV: most value within the budget', d:'Choose the combination with the highest total NPV that fits the budget, positive NPVs only.'},
        {k:'C', t:'IRR: highest return first', d:'Take projects in order of IRR, if above your rate, until the money runs out.'}]},
      {id:'fin', title:'How to finance it', tag:'Capital structure', context:function(level, c){
        var m = sel(c, 'UG'); return '<p>Your rule selects <strong>' + (m.chosen.length ? m.chosen.join(' + ') : 'nothing') + '</strong>, costing <strong>₹' + m.invested + ' lakh</strong>, with about <strong>₹' + m.y1.toFixed(1) + ' lakh</strong> of cash inflow in year 1. A bank offers a 5-year loan at 10%. Interest is tax-deductible (tax rate 25%).</p>';
      }, opts:[
        {k:'A', t:'All family equity', d:'No loan. The family’s own money.'},
        {k:'B', t:'Half bank loan, half family money', d:'The usual mix for a business like this.'},
        {k:'C', t:'All bank loan', d:'Keep the family’s money safe. The bank charges 3% more when the owners put in nothing of their own.'}]},
      {id:'limit', title:'The size of the budget', tag:'Capital rationing', levels:['PG'], context:function(level, c){
        var m = sel(c, 'PG'); return '<p>At ₹50 lakh your rule selects <strong>' + (m.chosen.length ? m.chosen.join(' + ') : 'nothing') + '</strong>. The bank would lend up to ₹30 lakh more, on the same terms as your financing choice.</p>';
      }, opts:[
        {k:'A', t:'Stick to ₹50 lakh', d:'The family’s plan.'},
        {k:'B', t:'Borrow up to ₹30 lakh more', d:'Budget up to ₹80 lakh; the extra is always a loan.'},
        {k:'C', t:'Keep ₹10 lakh in reserve', d:'Invest at most ₹40 lakh.'}]},
      {id:'commit', title:'How to commit to the solar project', tag:'Real options', levels:['PG'], context:function(level, c){
        var m = sel(c, 'PG'); return '<p>Demand for the new bottled range, which the solar and automation project serves, is uncertain: it could be <strong>40% above or 40% below</strong> the base case, equally likely. You will know which within a year.</p><p>' + (m.hasP2 ? 'Your plan includes the solar project (P2).' : '<strong>Your current plan does not include the solar project (P2)</strong>, so this choice may not matter.') + '</p>';
      }, opts:[
        {k:'A', t:'Commit the full ₹40 lakh now', d:'Build everything this year.'},
        {k:'B', t:'Pilot first, expand if demand is strong', d:'₹8 lakh pilot line now (about ₹1.5 lakh a year); spend ₹34 lakh more in year 1 only if demand is strong.'},
        {k:'C', t:'Wait a year, then decide', d:'Spend nothing now; build the full project next year only if demand is strong.'}]}
    ],
    model:function(c, level){
      var r = C.sim(c, level), m = r.m, t = TH[level], v, ids = r.ix.map(function(i){ return i.id; });
      var sound = c.rule === 'B' && !m.wrongRate && !m.wrongFc;
      if (sound && m.value >= t[0] && !m.distress) v = [1, 'Value Builder', 'The right projects, chosen for the right reasons, financed sensibly.'];
      else if (ids.indexOf('right-wrong-reasons') >= 0 && !m.distress) v = [3, 'Right Projects, Wrong Reasons', 'A good portfolio, chosen with a wrong rate or a biased forecast.'];
      else if (m.value >= t[1] && !m.distress) v = [2, 'Good Investments', 'Real value created; one decision left value on the table.'];
      else if (m.distress) v = [4, 'Overstretched', 'More debt than the first years’ cash flows can carry.'];
      else if (!m.chosen.length) v = [7, 'Nothing Built', 'No project passed your test. The family’s money earns nothing.'];
      else if (m.chosen.indexOf('P4') >= 0 || m.value < 1) v = [6, 'Value Destroyed', 'Money went into a project that returns less than it costs.'];
      else v = [5, 'Played It Safe', 'Only the small, quick projects: safe, but the biggest value creator was left out.'];
      var kp = [['Value created', L(m.value), m.value < 0 ? 'neg' : 'pos'], ['Projects built', m.chosen.length ? m.chosen.join(' + ') : 'none'], ['Invested now', '₹' + m.spentNow.toFixed(0) + ' lakh'], ['Bank loan', '₹' + m.debt.toFixed(1) + ' lakh'], ['Debt service cover, yr 1', m.debt ? m.dscr.toFixed(2) + '×' : 'no loan', m.distress ? 'neg' : '']];
      var rows = P.projects.map(function(p){
        var e = m.est.filter(function(x){ return x.p === p; })[0], built = m.rows.filter(function(x){ return x.p === p; })[0];
        return [p.id + ' ' + p.n + (built ? ' ✔' : ''), '₹' + p.cost + 'L', yrs(e.pb), (e.irr * 100).toFixed(1) + '%', L(e.npv), L(C.npv(p.cost, p.cf, P.trueRate)), built ? L(built.v) : '–'];
      });
      return {score:m.score, m:m, verdict:{rank:v[0], title:v[1], line:v[2]}, chips:[['Value', m.value >= t[0] ? 'Top' : m.value >= t[1] ? 'Good' : 'Low'], ['Process', sound ? 'Sound' : 'Flawed'], ['Debt', m.distress ? 'Squeezed' : m.debt ? 'Carried' : 'None']], kpis:kp,
        tables:[{title:'The projects: what you saw vs what happened', note:'“Your” columns use your forecast and your rate. “True NPV” uses the base case at the real 12% cost of capital. ✔ = built.' + (level === 'PG' ? ' For P2, “Value to you” includes your pilot or wait choice.' : ''), head:['Project', 'Cost', 'Your payback', 'Your IRR', 'Your NPV', 'True NPV', 'Value to you'], rows:rows},
          {title:'How the value adds up', head:['', 'Amount'], rows:[['True NPV of what you built', L(m.trueNpv)], ['Tax saved on loan interest (present value)', L(m.shield)]].concat(m.premium ? [['Extra interest for 100% bank funding', L(-m.premium)]] : []).concat(m.distress ? [['Cost of the debt squeeze', L(-m.distress)]] : []).concat([Object.assign(['Value created', L(m.value)], {tot:true})])}],
        interactions:r.ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Value created', get:function(r){ return r.m.value; }, fmt:L}, {l:'Invested now', get:function(r){ return r.m.spentNow; }, fmt:function(x){ return '₹' + x.toFixed(1) + ' lakh'; }}, {l:'Debt service cover', get:function(r){ return Math.min(r.m.dscr, 9); }, fmt:function(x){ return x >= 9 ? 'no loan' : x.toFixed(2) + '×'; }}],
    why:{
      fc:{concept:'forecasting bias', opts:{
        A:'<strong>Optimism bias</strong> is the most common error in capital budgeting: sponsors overstate the benefits of their own proposals. It makes weak projects look good.',
        B:'An independent, evidence-based base case. Not perfect, but unbiased: the right input to an NPV.',
        C:'<strong>Pessimism is also a bias.</strong> Cutting every forecast “to be safe” double-counts risk that the discount rate already prices, and rejects good projects.'}},
      rate:{concept:'the cost of capital', opts:{
        A:'A fixed deposit is nearly risk-free. A pickle business is not: using 8% undercharges for risk and lets projects that earn less than their true cost slip through.',
        B:'The <strong>cost of capital</strong> (the weighted cost of equity and debt for this risk) is the return the money could earn elsewhere at the same risk: the right hurdle.',
        C:'An arbitrary high hurdle rejects good projects. If the family wants more return, it should say why the risk is higher, not raise the rate by feel.'}},
      rule:{concept:'payback, NPV and IRR', opts:{
        A:'<strong>Payback</strong> is simple and stresses liquidity, but ignores everything after the cut-off and the time value of money.',
        B:'<strong>NPV</strong> measures value added in rupees, at the right risk. Under a budget limit, choose the combination with the highest total NPV.',
        C:'<strong>IRR</strong> is a percentage: it favours small, quick projects and can rank projects wrongly when their sizes differ. Under rationing, rupees of value matter, not percentages.'}},
      fin:{concept:'debt, tax shields and debt capacity', opts:{
        A:'No financial risk, but no tax saving on interest. The project decision should not depend on financing, but financing adds or subtracts value at the margin.',
        B:'Moderate debt earns a <strong>tax shield</strong> (interest is deductible) while year-1 cash flows comfortably cover the instalments.',
        C:'Maximum tax shield, but higher interest and a <strong>debt-service</strong> burden that early cash flows may not cover. Past debt capacity, the costs of distress outweigh the tax saving.'}},
      limit:{concept:'capital rationing', opts:{
        A:'<strong>Hard rationing</strong>: a fixed budget forces you to choose, and can leave positive-NPV projects unfunded.',
        B:'If good projects exceed the budget, relaxing the limit adds value, as long as the extra debt can be serviced.',
        C:'A cash reserve has value for a small firm, but here it leaves good projects unfunded.'}},
      commit:{concept:'real options', opts:{
        A:'A <strong>static NPV</strong> treats the decision as now-or-never. With demand uncertain either way, committing in full takes the whole downside.',
        B:'An <strong>option to expand</strong>: a small first step buys information; you invest the rest only in the good state. Flexibility has value.',
        C:'An <strong>option to wait</strong> also avoids the downside, but gives up a year of cash flows and the pilot’s early learning.'}}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
