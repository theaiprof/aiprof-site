/* Class code and team lock for team phones. The teacher's code fixes the number of teams (and class size
   where a game needs it); a phone picks its team once and can change it only with the teacher's PIN.
   This stops casual switching. It is not security: there is no server, and clearing browser data removes it. MIT licence. */
(function (G) {
  'use strict';
  var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', TTL = 12 * 3600 * 1000;
  var GAMES = {
    st: { name: 'The Stranger Test', path: 'sim-011-stranger-test/team.html', min: 4, max: 15 },
    kl: { name: 'Kaun Lega?', path: 'sim-018-kaun-lega/team.html', min: 2, max: 18 },
    ct: { name: 'Cut Through', path: 'sim-021-cut-through/team.html', min: 2, max: 15, size: true }
  };
  var IDS = ['st', 'kl', 'ct'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1024; }
  function bits(n, w) { var s = n.toString(2); while (s.length < w) s = '0' + s; return s; }
  // game 2, teams 5, extended 1, class size 8, PIN check 10, salt 4, checksum 10 = 40 bits = 8 characters
  function make(o) {
    var salt = o.salt === undefined ? Math.floor(Math.random() * 16) : o.salt;
    var body = bits(IDS.indexOf(o.game), 2) + bits(o.teams, 5) + bits(o.ext ? 1 : 0, 1) + bits(o.size || 0, 8) + bits(hash(salt + ':' + o.pin), 10) + bits(salt, 4);
    var all = body + bits(hash('sum:' + body), 10), c = '';
    for (var i = 0; i < 40; i += 5) c += A.charAt(parseInt(all.slice(i, i + 5), 2));
    return c.slice(0, 4) + '-' + c.slice(4);
  }
  function read(code) {
    var c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), all = '';
    if (c.length !== 8) return null;
    for (var i = 0; i < 8; i++) { var k = A.indexOf(c.charAt(i)); if (k < 0) return null; all += bits(k, 5); }
    var body = all.slice(0, 30);
    if (parseInt(all.slice(30), 2) !== hash('sum:' + body)) return null;
    var n = function (a, b) { return parseInt(body.slice(a, b), 2); };
    var o = { code: c.slice(0, 4) + '-' + c.slice(4), game: IDS[n(0, 2)], teams: n(2, 7), ext: !!n(7, 8), size: n(8, 16), pinCheck: n(16, 26), salt: n(26, 30) };
    var g = GAMES[o.game];
    return g && o.teams >= g.min && o.teams <= g.max ? o : null;
  }
  function pinOk(o, pin) { return hash(o.salt + ':' + pin) === o.pinCheck; }
  var API = { GAMES: GAMES, make: make, read: read, pinOk: pinOk };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  G.ClassLock = API;

  function key(game) { return 'aiprof.lock.' + game; }
  function saved(game) {
    try {
      var s = JSON.parse(localStorage.getItem(key(game)) || 'null'), o = s && read(s.code);
      if (o && o.game === game && s.team >= 1 && s.team <= o.teams && Date.now() - s.at < TTL) { o.team = s.team; return o; }
    } catch (e) {}
    return null;
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  var BOX = 'position:fixed;inset:0;z-index:1000;overflow:auto;background:#f6f3ec;color:#17202a;padding:20px;font:18px/1.5 system-ui,sans-serif';
  var FIELD = 'display:block;width:100%;max-width:340px;min-height:52px;margin:6px 0 14px;padding:0 12px;font:inherit;border:1px solid #777;border-radius:6px;background:#fff;color:#17202a';
  var BTN = 'min-height:52px;padding:0 22px;margin-right:8px;font:inherit;font-weight:700;border:1px solid #1d5c46;border-radius:6px';
  function panel(inner) { var p = el('<div role="dialog" aria-modal="true" style="' + BOX + '"><div style="max-width:420px;margin:0 auto">' + inner + '</div></div>'); document.body.appendChild(p); return p; }

  // Calls done(lock) at once if this phone has already joined, else after the join screen.
  API.require = function (game, done) {
    var have = saved(game);
    if (have) { badge(game, have); done(have); return; }
    var m = /[#&]class=([A-Za-z0-9-]+)/.exec(location.hash || '');
    var p = panel('<h1>' + GAMES[game].name + ': join your class</h1><label for="cl-code"><b>Class code</b> (your teacher shows it)</label>' +
      '<input id="cl-code" style="' + FIELD + ';text-transform:uppercase" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX">' +
      '<div id="cl-team"></div><p id="cl-msg" role="alert" style="color:#a32020"></p><button type="button" id="cl-go" style="' + BTN + ';background:#1d5c46;color:#fff">Join</button>');
    var code = p.querySelector('#cl-code'), box = p.querySelector('#cl-team'), msg = p.querySelector('#cl-msg'), go = p.querySelector('#cl-go');
    var cur = null, sure = false;
    function parse() {
      var o = read(code.value); if (o && o.game !== game) o = null;
      if ((o && o.code) === (cur && cur.code)) return;
      cur = o; sure = false; go.textContent = 'Join'; msg.textContent = '';
      if (!o) { box.innerHTML = ''; return; }
      var h = '<label for="cl-tn"><b>Your team number</b> (' + o.teams + ' teams in this class)</label><select id="cl-tn" style="' + FIELD + '"><option value="">Choose</option>';
      for (var i = 1; i <= o.teams; i++) h += '<option value="' + i + '">Team ' + i + '</option>';
      box.innerHTML = h + '</select>';
      box.querySelector('select').addEventListener('change', function () { sure = false; go.textContent = 'Join'; msg.textContent = ''; });
    }
    code.addEventListener('input', parse);
    go.addEventListener('click', function () {
      parse();
      if (!cur) { msg.textContent = 'That class code is not right for this game. Check the screen.'; return; }
      var t = +box.querySelector('select').value;
      if (!t) { msg.textContent = 'Choose your team number.'; return; }
      if (!sure) { sure = true; go.textContent = 'Yes, we are Team ' + t; msg.textContent = 'Check the number. Only your teacher can change it later.'; return; }
      try { localStorage.setItem(key(game), JSON.stringify({ code: cur.code, team: t, at: Date.now() })); } catch (e) {}
      cur.team = t; p.remove(); badge(game, cur); done(cur);
    });
    if (m) { code.value = m[1]; parse(); }
  };

  function badge(game, lock) {
    var b = el('<p style="text-align:center;margin:16px;font:14px system-ui,sans-serif">Class ' + lock.code + ' · Team ' + lock.team + ' of ' + lock.teams +
      ' · <button type="button" style="min-height:44px;background:none;border:0;text-decoration:underline;font:inherit;cursor:pointer;color:inherit">Teacher: change</button></p>');
    document.body.appendChild(b);
    var tries = 0, until = 0;
    b.querySelector('button').addEventListener('click', function () {
      var p = panel('<h1>Teacher only</h1><label for="cl-pin"><b>Teacher PIN</b></label><input id="cl-pin" type="password" inputmode="numeric" autocomplete="off" style="' + FIELD + '">' +
        '<p id="cl-pmsg" role="alert" style="color:#a32020"></p><button type="button" id="cl-ok" style="' + BTN + ';background:#1d5c46;color:#fff">Release this phone</button><button type="button" id="cl-no" style="' + BTN + ';background:#fff;color:#1d5c46">Cancel</button>');
      p.querySelector('#cl-no').addEventListener('click', function () { p.remove(); });
      p.querySelector('#cl-ok').addEventListener('click', function () {
        var msg = p.querySelector('#cl-pmsg');
        if (Date.now() < until) { msg.textContent = 'Too many tries. Wait a minute.'; return; }
        if (!pinOk(lock, p.querySelector('#cl-pin').value.trim())) { if (++tries >= 3) { tries = 0; until = Date.now() + 60000; } msg.textContent = 'Wrong PIN.'; return; }
        try { localStorage.removeItem(key(game)); } catch (e) {}
        history.replaceState(null, '', location.pathname); location.reload();
      });
    });
  }
})(this);
