/* Sends a solo game score to the class leaderboard when this device is signed in to the classroom.
   Points only, never marks: the score comes from the browser. Does nothing for anyone not signed in. MIT licence. */
(function (G) {
  'use strict';
  var API = 'https://aiprof-classroom.aiprof.workers.dev', KEY = 'aiprof.classroom.token';
  function note(text) {
    var n = document.getElementById('class-score');
    if (!n) { n = document.createElement('p'); n.id = 'class-score'; n.setAttribute('role', 'status'); n.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:999;margin:0;padding:10px 14px;border:1px solid #1d5c46;border-radius:8px;background:#fff;color:#17202a;font:16px/1.4 system-ui,sans-serif;text-align:center'; n.addEventListener('click', function () { n.remove(); }); document.body.appendChild(n); }
    n.textContent = text;
    clearTimeout(n.timer); n.timer = setTimeout(function () { n.remove(); }, 8000);
  }
  G.ClassScore = {
    send: function (sim, score, max, key) {
      var token = '';
      try { token = localStorage.getItem(KEY) || ''; } catch (e) {}
      if (!token || !(max > 0)) return;
      function call(name, body) {
        return fetch(API + '/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body || {}) })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error); return j; }); });
      }
      call('me').then(function (j) {
        var open = j.classes.filter(function (c) { return !c.closed && c.games.some(function (g) { return g.sim === sim && g.open; }); });
        if (!open.length) return j.classes.length ? note('Not counted for class: your teacher has not started this game.') : undefined;
        return Promise.all(open.map(function (c) { return call('attempt', { classId: c.id, simId: sim, score: Math.max(0, Math.min(max, score)), max: max, key: String(key), solo: true }); }))
          .then(function () { note('Score added to your class leaderboard.'); });
      }).catch(function (e) { note('Score not added to your class: ' + (e instanceof TypeError ? 'no connection.' : e.message)); });
    }
  };
})(window);
