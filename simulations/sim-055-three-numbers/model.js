/* SIM-055 Three Numbers: four weeks, six milk shops, three hidden problems. Every daily figure is generated, and the alerts are really computed from them. ₹; fictional. MIT licence. */
(function(root){
  function rng(s){ return function(){ s = (s * 48271) % 2147483647; return s / 2147483647; }; }
  var DAYS = 28, N = 6, names = ['Adajan', 'Katargam', 'Varachha', 'Udhna', 'Rander', 'Piplod'];
  var P = {days:DAYS, names:names, prob:[
      {id:'cold', shop:3, from:6, loss:1700, n:'Cold room fault at Udhna: milk sours'},
      {id:'rival', shop:1, from:10, loss:1300, n:'A new rival takes Katargam’s regular buyers'},
      {id:'cash', shop:5, from:15, loss:1500, n:'Cash goes missing at Piplod'}],
    fixDelay:1, visit:350, report:{A:0, B:0, C:0}, time:{A:90, B:180, C:0}, clean:110, weekly:20};
  // figure -> [normal level, usual wobble]; the series below add the three problems and a festival
  var FIG = {
    sales:{n:'Sales, ₹', base:24000, sd:1900}, cash:{n:'Cash short of milk sold, ₹', base:60, sd:55}, profit:{n:'Profit for the month', late:true},
    close:{n:'Closing stock, litres', base:60, sd:13}, thrown:{n:'Milk thrown, litres', base:9, sd:2.6}, orders:{n:'Litres ordered', base:420, sd:26},
    stars:{n:'App rating', base:4.3, sd:0.12}, regs:{n:'Regular buyers who came', base:180, sd:7}, signs:{n:'New sign-ups', base:12, sd:4}};
  var D = {};
  (function(){
    var r = rng(9091);
    function z(){ return Math.max(-1.9, Math.min(1.9, Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()))); }
    Object.keys(FIG).forEach(function(k){ if (FIG[k].late) return; D[k] = []; for (var d = 1; d <= DAYS; d++){ var row = []; for (var s = 0; s < N; s++) row.push(FIG[k].base + z() * FIG[k].sd); D[k].push(row); } });
    for (var d = 1; d <= DAYS; d++){ var i = d - 1;
      if (d >= 9 && d <= 19) for (var s = 0; s < N; s++) D.sales[i][s] += 3600;                      // festival orders lift every shop
      if (d >= 6){ D.thrown[i][3] += 15; D.close[i][3] -= 9; D.sales[i][3] -= 900; }
      if (d >= 10){ var k = Math.min(12, d - 9); D.regs[i][1] -= 4.2 * k; D.sales[i][1] -= 330 * k; D.stars[i][1] -= 0.01 * k; }
      if (d >= 15){ D.cash[i][5] += 420; }
    }
  })();
  var SEES = {cold:{thrown:1, close:1, sales:1}, rival:{regs:1, sales:1, stars:1}, cash:{cash:1}};
  function sim(c, level){
    var pg = level === 'PG', lim = pg ? {A:1, B:2.5, C:5}[c.limit] : 2.5, when = pg ? c.when : 'B';
    var pick = {money:{A:'sales', B:'cash', C:'profit'}[c.money], stock:{A:'close', B:'thrown', C:'orders'}[c.stock], people:{A:'stars', B:'regs', C:'signs'}[c.people]};
    var figs = [pick.money, pick.stock, pick.people], first = {}, falseN = 0, noise = when === 'A' ? 0.55 : 0, rr = rng(4242), log = [];
    figs.forEach(function(k){
      if (FIG[k].late) return;
      for (var d = 1; d <= DAYS; d++){
        if (when === 'C' && d % 7) continue;
        var vals = D[k][d - 1].map(function(v){ return v + (noise ? (rr() < 0.06 ? (rr() < 0.5 ? -1 : 1) * 3.2 * FIG[k].sd : 0) : 0); });
        var hits = [];
        if (c.view === 'A'){ var m = vals.reduce(function(a, b){ return a + b; }, 0) / N; if (Math.abs(m - FIG[k].base) > lim * FIG[k].sd) hits = [-1]; }   // one average for six shops
        else vals.forEach(function(v, s){ if (Math.abs(v - FIG[k].base) > lim * FIG[k].sd) hits.push(s); });
        hits.forEach(function(s){
          var q = P.prob.filter(function(x){ return x.shop === s && d >= x.from && SEES[x.id][k]; })[0];
          if (q){ if (!first[q.id] || d < first[q.id].d) first[q.id] = {d:d, k:k}; }
          else falseN++;
        });
      }
    });
    var tired = c.view === 'C' && falseN > 25 ? 3 : 0, read = c.view === 'B' ? 2 : 0;
    var rows = P.prob.map(function(x){
      var f = first[x.id], day = f ? f.d + P.fixDelay + tired + read : DAYS, via = f ? FIG[f.k].n : 'month-end accounts';
      if (day >= DAYS){ day = DAYS; via = f ? via : 'month-end accounts'; }
      return {n:x.n, from:x.from, day:day, via:via, seen:!!f, lost:(day - x.from) * x.loss};
    });
    var lost = rows.reduce(function(s, r){ return s + r.lost; }, 0), visits = c.view === 'B' ? 0 : Math.min(falseN, 30) * P.visit;
    var daily = (c.view === 'B' ? 180 : c.view === 'A' ? 60 : 90) + (when === 'B' && pg ? P.clean : when === 'C' ? -60 : 0), run = daily * DAYS;
    return {m:{total:lost + visits + run, lost:lost, visits:visits, run:run, rows:rows, falseN:falseN, seen:rows.filter(function(r){ return r.seen; }).length, figs:figs, minutes:c.view === 'B' ? 18 : c.view === 'A' ? 3 : 4}};
  }
  root.THREE = {P:P, FIG:FIG, D:D, sim:sim, SEES:SEES};
})(typeof window !== 'undefined' ? window : globalThis);
