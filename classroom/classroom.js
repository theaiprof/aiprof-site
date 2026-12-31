(function () {
  var $ = function (i) { return document.getElementById(i); }, C = window.CLASSROOM, TEACH = document.body.getAttribute('data-mode') === 'teacher';
  var KEY = 'aiprof.classroom.token', token = '', data = null;
  // Stays on this device for 120 days, until Sign out.
  try { token = localStorage.getItem(KEY) || ''; } catch (e) {}
  function keep(t) { token = t; try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} }
  function say(t, bad) { $('msg').textContent = t; $('msg').className = bad ? 'neg' : 'meta'; }
  function call(name, body) {
    return fetch(C.api + '/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { if (r.status === 401 && name !== 'login') { keep(''); signedOut(); } if (!r.ok) throw new Error(j.error); return j; }); });
  }
  function fail(e) { say(e instanceof TypeError ? 'No connection. Try again.' : e.message, true); }
  // [id, name, folder, has a team page]
  var GAMES = [['sim-023','Kaveri Fresh','sim-023-kaveri-fresh',1],['sim-011','The Stranger Test','sim-011-stranger-test',1],['sim-018','Kaun Lega?','sim-018-kaun-lega',1],['sim-021','Cut Through','sim-021-cut-through',1],['sim-002','Zero-Sum Trading','sim-002-zero-sum-trading'],['sim-003',"Empty Rooms Don't Keep",'sim-003-empty-rooms'],['sim-004','Mind the Gap','sim-004-mind-the-gap'],['sim-005','Seven Ps, One Promise','sim-005-seven-ps'],['sim-006','Chai Cart Economics','sim-006-chai-cart'],['sim-007','The Kirana Ledger','sim-007-kirana-ledger'],['sim-008','Capital Call','sim-008-capital-call'],['sim-009','First Team','sim-009-first-team'],['sim-010','Last Berth','sim-010-last-berth'],['sim-012','Initiating Coverage','sim-012-initiating-coverage'],['sim-013','Tint War','sim-013-tint-war'],['sim-014','Review Cycle','sim-014-review-cycle'],['sim-015','Trace','sim-015-trace'],['sim-016','Cut the Crowd','sim-016-cut-the-crowd'],['sim-017','Ripple','sim-017-ripple'],['sim-019','Shelf Life','sim-019-shelf-life'],['sim-020','Gate to Galli','sim-020-gate-to-galli'],['sim-022','Costing Floor','sim-022-costing-floor']];
  var SOLO = { 'sim-011': 'solo.html', 'sim-012': 'fingerprints.html', 'sim-013': 'eightquarters.html', 'sim-014': 'earlywarning.html' };
  function game(id) { return GAMES.filter(function (g) { return g[0] === id; })[0] || [id, id, '']; }
  function words(id) { return $(id).value.split(/[\s,;]+/).filter(Boolean); }
  if ($('gsel')) GAMES.forEach(function (g) { $('gsel').add(new Option(g[1] + (g[3] ? ' (team game)' : ''), g[0])); });
  function el(tag, text) { var n = document.createElement(tag); n.textContent = text; return n; }
  function classId() { return +$('cls').value; }
  function current() { return (TEACH ? data.teaching : data.classes).filter(function (c) { return c.id === classId(); })[0]; }

  function signedOut() {
    $('app').hidden = $('who').hidden = true; $('signin').hidden = false;
    if (!C.clientId) return say('Sign-in is not switched on yet.', true);
    function draw() {
      google.accounts.id.initialize({ client_id: C.clientId, callback: function (r) { call('login', { credential: r.credential, agreed: $('agree').checked }).then(function (j) { keep(j.token); say(''); show(j); }).catch(fail); } });
      google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', width: 280 });
    }
    if (window.google && google.accounts) return draw();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = draw;
    s.onerror = function () { say('Google sign-in could not load.', true); }; document.head.appendChild(s);
  }

  function board() {
    if (!classId()) return;
    var id = classId();
    call('board', { classId: id }).then(function (j) {
      if (id !== classId()) return;
      $('board').textContent = '';
      [['Teams', j.teams], ['Individuals', j.individuals]].forEach(function (g) {
        $('board').appendChild(el('h3', g[0]));
        if (!g[1].length) return $('board').appendChild(el('p', 'No results yet.'));
        var t = document.createElement('table');
        g[1].forEach(function (r, i) { var tr = t.insertRow(); [i + 1, r.name, r.points + ' pts'].forEach(function (v) { tr.appendChild(el('td', v)); }); });
        $('board').appendChild(t);
      });
    }).catch(fail);
  }

  function pick() {
    var c = current(); if (!c) return;
    if (TEACH) { $('ccode').textContent = c.closed ? 'Closed' : c.code; $('close').textContent = c.closed ? 'Reopen this class' : 'Close this class'; }
    else {
      $('nick2').value = c.nickname;
      $('team').textContent = c.team ? c.team.name + ': ' + c.team.emails.map(function (m) { return m + (c.team.invited.indexOf(m) > -1 ? ' (invited)' : ''); }).join(', ') : 'No team yet.';
      $('teamf').hidden = !!c.team; $('change').hidden = !c.team;
      $('tcode').textContent = c.team ? 'Team code: ' + c.team.code + '. Share it with a classmate; your teacher approves who joins.' : '';
      $('codef').hidden = !!c.team; $('waiting').textContent = !c.team && c.waiting ? 'Waiting for your teacher to add you to ' + c.waiting + '.' : ''; $('asked').hidden = !(c.team && c.team.asked);
      var box = $('games'); box.textContent = '';
      if (!c.games.length) box.appendChild(el('p', 'Your teacher has not started a game yet.'));
      c.games.forEach(function (g) {
        var s = game(g.sim), p = el('p', s[1] + ' · '), a = el('a', g.open ? 'Play' : 'Closed. Read about it');
        a.href = '../simulations/' + s[2] + '/' + (g.open && s[3] ? 'team.html' : ''); p.appendChild(a);
        if (g.open && SOLO[g.sim]) { var b = el('a', 'Play solo (your own points)'); b.href = '../simulations/' + s[2] + '/' + SOLO[g.sim]; p.appendChild(document.createTextNode(' · ')); p.appendChild(b); }
        box.appendChild(p);
      });
    }
    board(); people();
  }

  function button(label, fn) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function people() {
    if (!TEACH || !classId()) return;
    var id = classId();
    call('members', { classId: id }).then(function (j) {
      if (id !== classId()) return;
      function send(name, body) { say(''); body.classId = id; call(name, body).then(function () { say(SAID[name] || 'Saved.'); board(); people(); }).catch(fail); }
      var gl = $('glist'); gl.textContent = '';
      j.games.forEach(function (g) {
        var d = el('div', ''); d.className = 'person';
        d.appendChild(el('p', game(g.sim)[1] + ' · ' + (g.open ? 'Running' : g.started ? 'Paused' : 'Not started')));
        d.appendChild(button(g.open ? 'Pause' : g.started ? 'Resume' : 'Start', function () { send('setGame', { simId: g.sim, state: g.open ? 'pause' : 'start' }); }));
        d.appendChild(button('Take off', function () { send('setGame', { simId: g.sim, state: 'remove' }); }));
        if (g.sim === 'sim-023') { var k = el('a', 'Open the game’s teacher screen'); k.href = '../simulations/sim-023-kaveri-fresh/teacher.html?class=' + id; d.appendChild(document.createTextNode(' ')); d.appendChild(k); }
        gl.appendChild(d);
      });
      var rl = $('rlist'); rl.textContent = ''; $('reqs').hidden = !(j.requests.length + j.joins.length); $('allow').hidden = j.joins.length < 2;
      j.joins.forEach(function (q) {
        var d = el('div', ''); d.className = 'person';
        d.appendChild(el('p', q.email + ' wants to join ' + q.team));
        d.appendChild(button('Approve', function () { send('decideJoin', { email: q.email, approve: true }); }));
        d.appendChild(button('Reject', function () { send('decideJoin', { email: q.email, approve: false }); }));
        rl.appendChild(d);
      });
      j.requests.forEach(function (q) {
        var d = el('div', ''); d.className = 'person';
        d.appendChild(el('p', [q.team + ' (asked by ' + q.by + ')', q.name ? 'New name: ' + q.name : '', q.added ? 'Add: ' + q.added : '', q.removed ? 'Remove: ' + q.removed : ''].filter(Boolean).join(' · ')));
        d.appendChild(button('Approve', function () { send('decide', { id: q.id, approve: true }); }));
        d.appendChild(button('Reject', function () { send('decide', { id: q.id, approve: false }); }));
        rl.appendChild(d);
      });
      var box = $('people'); box.textContent = '';
      var rows = j.joined.map(function (p) { return { email: p.email, name: p.nickname, team: p.team ? p.team + (p.invited ? ' (invited)' : '') : '', state: p.removed ? 'Removed' : p.listed ? 'Joined' : 'Not on list' }; })
        .concat(j.waiting.map(function (p) { return { email: p.email, name: '', team: p.team + (p.invited ? ' (invited)' : ''), state: 'Not joined' }; }));
      if (!rows.length) return box.appendChild(el('p', 'No one has joined yet.'));
      rows.forEach(function (p) {
        var d = el('div', ''); d.className = 'person';
        d.appendChild(el('p', [p.email, p.name, p.team, p.state].filter(Boolean).join(' · ')));
        function act(label, name, ask) {
          d.appendChild(button(label, function () {
            if (ask && !confirm(ask + ' ' + p.email + '?')) return;
            say(''); call(name, { classId: id, email: p.email }).then(function () { say(SAID[name]); board(); people(); }).catch(fail);
          }));
        }
        if (p.team) act('Remove from team', 'removeFromTeam');
        if (p.state === 'Removed') act('Let back in', 'restoreStudent'); else if (p.state !== 'Not joined') act('Remove', 'removeStudent', 'Remove from this class:');
        act('Delete data', 'eraseStudent', 'Permanently delete the data in this class for');
        box.appendChild(d);
      });
    }).catch(fail);
  }

  function invites(list) {
    var box = $('invites'); if (!box) return; box.textContent = '';
    list.forEach(function (i) {
      var f = el('section', ''); f.className = 'card';
      f.appendChild(el('p', i.fixed ? 'Your teacher placed you in team ' + i.team + ' in ' + i.name + '.' : i.by + ' invited you to team ' + i.team + ' in ' + i.name + '.'));
      var nick = document.createElement('input'); nick.maxLength = 30; nick.placeholder = 'Your nickname'; nick.setAttribute('aria-label', 'Your nickname');
      if (!i.member) f.appendChild(nick);
      function answer(yes) { say(''); call('respond', { classId: i.classId, accept: yes, nickname: nick.value }).then(show).catch(fail); }
      f.appendChild(button('Join team', function () { answer(true); })); if (!i.fixed) f.appendChild(button('Decline', function () { answer(false); }));
      box.appendChild(f);
    });
  }

  function show(j) {
    var was = data && classId(); data = j;
    $('signin').hidden = true; $('app').hidden = $('who').hidden = false;
    $('who').firstChild.textContent = j.user.email;
    var list = TEACH ? j.teaching : j.classes;
    if (TEACH) {
      var t = j.user.role !== 'student'; $('t').hidden = !t; $('notteacher').hidden = t; $('addt').hidden = j.user.role !== 'owner'; $('one').hidden = !list.length;
    } else { $('in').hidden = !list.length; $('joinf').hidden = !!list.length; invites(j.invites); }
    $('cls').textContent = '';
    list.forEach(function (c) { $('cls').add(new Option(c.name + (c.closed ? ' (closed)' : ''), c.id)); });
    if (was && list.some(function (c) { return c.id === was; })) $('cls').value = was;
    pick();
    // A class code typed on /join/ arrives in the address: fill it in, ready to join.
    var m = !TEACH && /^#code=([A-Z0-9]{6})$/.exec(location.hash);
    if (m && !list.some(function (c) { return c.code === m[1]; })) { $('joinf').hidden = false; $('code').value = m[1]; }
  }

  function form(id, fn) { if ($(id)) $(id).addEventListener('submit', function (ev) { ev.preventDefault(); say(''); fn(); }); }
  function refreshMe() { return call('me').then(show); }
  form('joinf', function () { call('join', { code: $('code').value.trim(), nickname: $('nick').value }).then(function (j) { $('code').value = ''; history.replaceState(null, '', location.pathname); show(j); }).catch(fail); });
  form('teamf', function () { call('team', { classId: classId(), name: $('tname').value, emails: words('mates') }).then(function (j) { $('teamf').reset(); show(j); say('Team created.'); }).catch(fail); });
  if ($('allow')) $('allow').addEventListener('click', function () { call('decideJoin', { classId: classId(), all: true, approve: true }).then(function (j) { say(j.skipped.length ? 'Not added: ' + j.skipped.join(', ') : 'All approved.'); board(); people(); }).catch(fail); });
  [['export', 'export', 'results'], ['dstages', 'exportStages', 'stages'], ['dcurve', 'exportCurve', 'learning-curve']].forEach(function (x) {
    if ($(x[0])) $(x[0]).addEventListener('click', function () { call(x[1], { classId: classId() }).then(function (j) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j.csv], { type: 'text/csv' })); a.download = x[2] + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }).catch(fail); });
  });
  form('codef', function () { call('joinTeam', { classId: classId(), code: $('tjoin').value.trim() }).then(function (j) { $('codef').reset(); show(j); say('Sent to your teacher.'); }).catch(fail); });
  form('autof', function () {
    if (!confirm('Put every joined student without a team into new teams?')) return;
    call('autoTeams', { classId: classId(), size: +$('asize').value, prefix: $('aprefix').value }).then(function (j) { say(j.students + ' students placed in ' + j.teams + ' teams.'); board(); people(); }).catch(fail);
  });
  form('reqf', function () { call('requestChange', { classId: classId(), name: $('rname').value, add: words('radd'), remove: words('rdrop') }).then(function (j) { $('reqf').reset(); $('change').open = false; show(j); say('Sent to your teacher.'); }).catch(fail); });
  form('gamef', function () { call('setGame', { classId: classId(), simId: $('gsel').value, state: 'add' }).then(function () { say('Game added. Press Start when class is ready.'); people(); }).catch(fail); });
  form('teamsf', function () {
    var id = classId(), f = $('tcsv').files[0];
    (f ? f.text() : Promise.resolve('')).then(function (t) { return call('setTeams', { classId: id, csv: t + '\n' + $('tpaste').value }); })
      .then(function (j) { $('teamsf').reset(); say(j.placed + ' placed.' + (j.skipped.length ? ' Skipped: ' + j.skipped.join(', ') : '')); board(); people(); }).catch(fail);
  });
  form('nickf', function () { call('nickname', { classId: classId(), nickname: $('nick2').value }).then(function (j) { show(j); say('Nickname changed.'); }).catch(fail); });
  form('newf', function () { call('createClass', { name: $('cname').value }).then(function (c) { $('cname').value = ''; return refreshMe().then(function () { $('cls').value = c.id; pick(); }); }).catch(fail); });
  form('csvf', function () { var id = classId(), mode = document.querySelector('input[name=mode]:checked').value; if (mode === 'replace' && !confirm('Start a new list? Anyone not in this file is shut out.')) return; $('csv').files[0].text().then(function (t) { return call('roster', { classId: id, csv: t, mode: mode }); }).then(function (j) { $('csvf').reset(); say(j.added + ' emails on the list.'); board(); people(); }).catch(fail); });
  var SAID = { removeFromTeam: 'Removed from the team.', removeStudent: 'Removed from the class.', restoreStudent: 'They can use the class again.', eraseStudent: 'Their data in this class is deleted.', addTeacher: 'Teacher added.', removeTeacher: 'Teacher removed.' };
  function action(id, first, body) {
    if ($(id)) $(id).addEventListener('submit', function (ev) {
      ev.preventDefault(); say('');
      var name = ev.submitter && ev.submitter.name || first, b = body();
      if (name === 'removeTeacher' && !confirm('Remove teacher: ' + b.email + '?')) return;
      call(name, b).then(function () { $(id).reset(); say(SAID[name]); board(); }).catch(fail);
    });
  }
  action('restf', 'restoreStudent', function () { return { classId: classId(), email: $('rest').value }; });
  action('addt', 'addTeacher', function () { return { email: $('tmail').value }; });
  if ($('close')) $('close').addEventListener('click', function () {
    var c = current();
    if (!c.closed && !confirm('Close ' + c.name + '? No one can join, change teams or add scores until you reopen it.')) return;
    call('closeClass', { classId: c.id, open: !!c.closed }).then(function (j) { show(j); say(c.closed ? 'Class reopened.' : 'Class closed.'); }).catch(fail);
  });
  $('cls').addEventListener('change', pick);
  $('refresh').addEventListener('click', function () { board(); people(); });
  $('agree').addEventListener('change', function () { $('gbtn').hidden = !this.checked; });
  $('out').addEventListener('click', function () { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); call('logout').catch(function () {}).then(function () { keep(''); data = null; say(''); signedOut(); }); });
  if (token) refreshMe().catch(function (e) { fail(e); signedOut(); }); else signedOut();
})();
