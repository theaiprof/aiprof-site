/* SIM-014 Review Cycle: screen pieces shared by review.html (phones) and chair.html (projector and the
   spare Cell slot). Builds HTML strings from the engine's readings. MIT licence. */
(function (G) {
  'use strict';
  var RC = G.RC;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function budChip(r) { return '<span class="chip ' + r.colour + '">' + esc(r.budTxt) + ' ' + r.colour + '</span>'; }
  function premChip(r) { return '<span class="chip ' + (r.pin ? 'green' : 'red') + '">' + (r.pin ? 'In band' : 'Out of band') + '</span>'; }
  function msChip(r) { return '<span class="chip ' + (r.off ? 'red' : 'green') + '">' + r.ms + '</span>'; }
  function gone(L, u) { return RC.NAMES[u] + ': ' + (L[u] === 3 ? 'divested' : 'demerged'); }
  function eventLine(ev) {
    var who = RC.NAMES[ev.u], act = RC.ACTIONS[ev.a];
    if (ev.kind === 'trigger') {
      if (ev.declined) return 'Trigger ' + ev.n + ' fired: Change the head, ' + who + '. The Chairman declined: "Kunal stays." No cost.';
      return 'Trigger ' + ev.n + ' fired ' + (ev.when === 'mid' ? 'mid-quarter' : 'on the budget; it acts from next quarter') + ': ' + act + ', ' + who + '.';
    }
    if (ev.declined) return 'Your intervention after Quarter ' + ev.q + ': Change the head, ' + who + '. The Chairman declined: "Kunal stays." No cost.';
    if (ev.left) return 'Your intervention after Quarter ' + ev.q + ' had no effect: ' + who + ' has left the group.';
    return 'Your intervention after Quarter ' + ev.q + ' took effect: ' + act + ', ' + who + '.';
  }
  // The Cell's quarter MIS (R-8). run = RC.play(...); q = 1..4; control = the Cell's sensors.
  function cellMIS(run, q, control, L) {
    var m = run.mis[q - 1], s = control.sensors || { prem: [], ms: [], desk: false }, h = '';
    var evs = run.events[q - 1].filter(function (e) { return e.kind === 'trigger'; });
    var prev = q > 1 ? run.events[q - 2].filter(function (e) { return e.kind === 'trigger' && e.when === 'next'; }) : [];
    if (evs.length) h += '<div role="status" aria-live="polite">' + evs.filter(function (e) { return e.when === 'mid'; }).concat(evs.filter(function (e) { return e.when === 'next'; }))
      .map(function (e) { return '<p class="alert">' + esc(eventLine(e)) + '</p>'; }).join('') + '</div>';
    h += '<h3>Budget, every business</h3><ul class="mis">';
    for (var u = 0; u < 6; u++) {
      if (!m[u]) { h += '<li><span class="nm">' + esc(RC.NAMES[u]) + '</span><span class="chip grey">' + (L[u] === 3 ? 'divested' : 'demerged') + '</span></li>'; continue; }
      h += '<li><span class="nm">' + esc(RC.NAMES[u]) + '</span><span class="fig">' + budChip(m[u]) + '</span><span class="sub">vs budget, %</span></li>';
    }
    h += '</ul>';
    if (s.prem.length) {
      h += '<h3>Premise sensors</h3><ul class="mis">';
      s.prem.slice().sort().forEach(function (u) {
        var r = m[u], P = RC.PREM[u];
        h += '<li><span class="nm">' + esc(RC.NAMES[u]) + '</span>' + (r ? '<span class="fig">' + esc(r.premTxt) + ' ' + premChip(r) + '</span><span class="sub">' + esc(P.name) + ', ' + esc(P.unit) + '. Band ' + esc(P.band) + '.</span>' : '<span class="chip grey">left the group</span>') + '</li>';
      });
      h += '</ul>';
    }
    if (s.ms.length) {
      h += '<h3>Milestone sensors</h3><ul class="mis">';
      s.ms.slice().sort().forEach(function (u) { var r = m[u]; h += '<li><span class="nm">' + esc(RC.NAMES[u]) + '</span>' + (r ? msChip(r) : '<span class="chip grey">left the group</span>') + '</li>'; });
      h += '</ul>';
    }
    if (s.desk) {
      h += '<h3>Surveillance desk</h3><ul class="mis">';
      for (u = 0; u < 6; u++) if (m[u]) h += '<li><span class="nm">' + esc(RC.NAMES[u]) + '</span><span class="chip ' + (m[u].stir ? 'amber' : 'grey') + '">' + (m[u].stir ? 'Stirring' : 'Quiet') + '</span></li>';
      h += '</ul>';
    }
    var left = []; for (u = 0; u < 6; u++) if (!m[u]) left.push(gone(L, u));
    if (left.length) h += '<p class="note">' + esc(left.join('. ')) + '.</p>';
    var man = q > 1 ? run.events[q - 2].filter(function (e) { return e.kind === 'manual'; }) : [];
    if (man.length || prev.length) h += '<p class="note">' + man.concat(prev).map(function (e) { return esc(eventLine(e)); }).join(' ') + '</p>';
    return h;
  }
  // The Division's own view (R-8D) for one quarter.
  function divisionQuarter(row, u, L) {
    if (!row) return '<p class="fig">' + esc(gone(L, u)) + '.</p><p>Your business has left the group. Nothing more to report.</p>';
    var P = RC.PREM[u];
    return '<ul class="mis"><li><span class="nm">Budget</span><span class="fig">' + budChip(row) + '</span><span class="sub">vs budget, %</span></li>' +
      '<li><span class="nm">Premise</span><span class="fig">' + esc(row.premTxt) + ' ' + premChip(row) + '</span><span class="sub">' + esc(P.name) + ', ' + esc(P.unit) + '. Band ' + esc(P.band) + '.</span></li>' +
      '<li><span class="nm">Milestone</span>' + msChip(row) + '</li></ul>' +
      '<p class="note">Corporate may have acted. You are not told.</p>';
  }
  function bars(items) { // items: [{label, from, to, kind}]
    var vals = []; items.forEach(function (i) { vals.push(i.from, i.to); });
    var lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max.apply(null, vals), span = (hi - lo) || 1;
    return '<div class="bridge" role="list">' + items.map(function (i) {
      var a = Math.min(i.from, i.to), b = Math.max(i.from, i.to), left = (a - lo) / span * 100, w = Math.max(0.6, (b - a) / span * 100);
      return '<div class="b" role="listitem"><span>' + esc(i.label) + '</span><span class="t" aria-hidden="true"><i class="' + (i.kind || '') + '" style="left:' + left.toFixed(2) + '%;width:' + w.toFixed(2) + '%"></i></span><span class="n">' + esc(i.text != null ? i.text : fmt(i.to - (i.delta ? i.from : 0))) + '</span></div>';
    }).join('') + '</div>';
  }
  function fmt(n) { var s = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '-' : '') + s; }
  function sgn(n) { return (n > 0 ? '+' : n < 0 ? '-' : '') + fmt(Math.abs(n)); }
  // R-11 for a Cell.
  function cellResults(res, L) {
    var h = '<h3>Your Bridge</h3>' + bars([
      { label: 'No control', from: 0, to: res.noControl, text: fmt(res.noControl) },
      { label: 'Your control', from: res.noControl, to: res.mine, kind: res.control >= 0 ? 'mine' : 'down', text: sgn(res.control) },
      { label: 'Your result', from: 0, to: res.mine, text: fmt(res.mine) }]);
    h += '<p class="note">FY31 contribution, Rs crore. The no-control result is the same for every Cell. Nobody else’s numbers are on this phone.</p>';
    h += '<h3>Loss sources</h3><ul class="mis">' + res.panel.map(function (p) {
      var c = p.status === 'Caught' ? 'green' : p.status === 'Made worse' ? 'red' : p.status === 'Missed' ? 'amber' : 'grey';
      return '<li><span class="nm">' + esc(p.name) + '</span><span class="chip ' + c + '">' + p.status + '</span><span class="sub">No control ' + fmt(p.z) + '; yours ' + fmt(p.y) + '</span></li>';
    }).join('') + '</ul>';
    h += '<p>Heads changed: ' + res.heads + (res.heads ? ', cost ' + fmt(res.headCost) + ' (' + fmt(res.heads ? res.headCost / res.heads : 0) + ' each).' : '.') + '</p>';
    h += '<h3>By business</h3><div class="tbl"><table><thead><tr><th>Business</th><th>Mandate</th><th class="n">Contribution</th><th>Losses</th></tr></thead><tbody>';
    res.run.losses.forEach(function (l, u) {
      var parts = [];
      if (l.mis) parts.push('misfit ' + fmt(l.mis)); if (l.st) parts.push('structure ' + fmt(l.st)); if (l.pr > 0) parts.push('premise ' + fmt(l.pr));
      if (l.pr < 0) parts.push('premise gain ' + fmt(-l.pr)); if (l.cr) parts.push('credit ' + fmt(l.cr)); if (l.cu) parts.push('culture ' + fmt(l.cu)); if (l.hd) parts.push('heads ' + fmt(l.hd));
      h += '<tr><td>' + esc(RC.NAMES[u]) + '</td><td>' + RC.LABELS[L[u]] + '</td><td class="n fig">' + fmt(l.con) + '</td><td>' + esc(parts.join(', ') || 'none') + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }
  function divisionResults(dv, u, L) {
    var l = dv.loss, parts = [];
    if (l.mis) parts.push(['Misfit', l.mis]); if (l.st) parts.push(['Structure', l.st]); if (l.pr > 0) parts.push(['Premise', l.pr]);
    if (l.pr < 0) parts.push(['Premise gain', -l.pr]); if (l.cr) parts.push(['Credit', l.cr]); if (l.cu) parts.push(['Culture', l.cu]);
    return '<p class="lbl">' + esc(RC.NAMES[u]) + ', ' + RC.LABELS[L[u]] + '</p><p class="big">' + fmt(l.con) + '</p><p class="note">Your business’s FY31 contribution if corporate did nothing all year (Rs crore). Its mandate was worth ' + fmt(l.V) + '.</p>' +
      '<ul class="mis">' + (parts.length ? parts.map(function (p) { return '<li><span class="nm">' + p[0] + '</span><span class="fig">' + fmt(p[1]) + '</span></li>'; }).join('') : '<li><span class="nm">No losses</span><span></span></li>') + '</ul>' +
      '<p class="fig">Quarters your milestone said Off track: ' + dv.offCount + '</p>';
  }
  G.RCUI = { esc: esc, cellMIS: cellMIS, divisionQuarter: divisionQuarter, cellResults: cellResults, divisionResults: divisionResults, bars: bars, fmt: fmt, sgn: sgn, eventLine: eventLine };
})(typeof window !== 'undefined' ? window : globalThis);
