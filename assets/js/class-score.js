/* Sends results to the classroom when this device is signed in there: a score for the leaderboard (points only,
   never marks, because it comes from the browser) and stage-by-stage results that only the teacher can read.
   Does nothing for anyone not signed in. MIT licence. */
(function (G) {
  'use strict';
  var API = 'https://aiprof-classroom.aiprof.workers.dev', KEY = 'aiprof.classroom.token', sent = {};
  function note(text) {
    var n = document.getElementById('class-score');
    if (!n) { n = document.createElement('p'); n.id = 'class-score'; n.setAttribute('role', 'status'); n.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:999;margin:0;padding:10px 14px;border:1px solid #1d5c46;border-radius:8px;background:#fff;color:#17202a;font:16px/1.4 system-ui,sans-serif;text-align:center'; n.addEventListener('click', function () { n.remove(); }); document.body.appendChild(n); }
    n.textContent = text;
    clearTimeout(n.timer); n.timer = setTimeout(function () { n.remove(); }, 8000);
  }
  // o: { sim, run, solo, score, max, stages: [[name, score or null, max or null, detail]] }
  function report(o) {
    var token = '';
    try { token = localStorage.getItem(KEY) || ''; } catch (e) {}
    var id = JSON.stringify(o);
    if (!token || sent[id]) return;
    sent[id] = 1;
    function call(name, body) {
      return fetch(API + '/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body || {}) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); return j; }); });
    }
    call('me').then(function (j) {
      var open = j.classes.filter(function (c) { return !c.closed && c.games.some(function (g) { return g.sim === o.sim && g.open; }); });
      if (!open.length) return (delete sent[id], j.classes.length) ? note('Not saved for class: your teacher has not started this game.') : undefined;
      return Promise.all(open.map(function (c) {
        var base = { classId: c.id, simId: o.sim, key: String(o.run), solo: !!o.solo };
        var jobs = [];
        if (o.stages) jobs.push(call('stage', Object.assign({ stages: o.stages.map(function (s) { return { stage: s[0], score: s[1], max: s[2], detail: s[3] || '' }; }) }, base)));
        if (o.max > 0) jobs.push(call('attempt', Object.assign({ score: Math.max(0, Math.min(o.max, o.score)), max: o.max }, base)));
        return Promise.all(jobs);
      })).then(function () { note('Saved for your class.'); });
    }).catch(function (e) { delete sent[id]; note('Not saved for your class: ' + (e instanceof TypeError ? 'no connection.' : e.message)); });
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  G.ClassScore = { report: report, today: today };
})(window);
