(function () {
  var $ = function (i) { return document.getElementById(i); }, C = window.CLASSROOM, TEACH = document.body.getAttribute('data-mode') === 'teacher';
  var KEY = 'aiprof.classroom.token', token = '', data = null;
  // Kept only for this browser tab, so a shared computer forgets it when the tab is closed.
  try { localStorage.removeItem(KEY); token = sessionStorage.getItem(KEY) || ''; } catch (e) {}
  function keep(t) { token = t; try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch (e) {} }
  function say(t, bad) { $('msg').textContent = t; $('msg').className = bad ? 'neg' : 'meta'; }
  function call(name, body) {
    return fetch(C.api + '/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { if (r.status === 401 && name !== 'login') { keep(''); signedOut(); } if (!r.ok) throw new Error(j.error); return j; }); });
  }
  function fail(e) { say(e instanceof TypeError ? 'No connection. Try again.' : e.message, true); }
  function el(tag, text) { var n = document.createElement(tag); n.textContent = text; return n; }
  function classId() { return +$('cls').value; }
  function current() { return (TEACH ? data.teaching : data.classes).filter(function (c) { return c.id === classId(); })[0]; }

  function signedOut() {
    $('app').hidden = $('who').hidden = true; $('signin').hidden = false;
    if ($('erase')) $('erase').hidden = true;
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
      $('leave').hidden = !c.team;
      $('tnamerow').hidden = !!c.team; $('mates').value = '';
    }
    board(); people();
  }

  function button(label, fn) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', fn); return b; }

  function people() {
    if (!TEACH || !classId()) return;
    var id = classId();
    call('members', { classId: id }).then(function (j) {
      if (id !== classId()) return;
      var box = $('people'); box.textContent = '';
      var rows = j.joined.map(function (p) { return { email: p.email, name: p.nickname, team: p.team ? p.team + (p.invited ? ' (invited)' : '') : '', state: p.removed ? 'Removed' : p.listed ? 'Joined' : 'Not on list' }; })
        .concat(j.waiting.map(function (p) { return { email: p.email, name: '', team: p.team + ' (invited)', state: 'Not joined' }; }));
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
      f.appendChild(el('p', i.by + ' invited you to team ' + i.team + ' in ' + i.name + '.'));
      var nick = document.createElement('input'); nick.maxLength = 30; nick.placeholder = 'Your nickname'; nick.setAttribute('aria-label', 'Your nickname');
      if (!i.member) f.appendChild(nick);
      function answer(yes) { say(''); call('respond', { classId: i.classId, accept: yes, nickname: nick.value }).then(show).catch(fail); }
      f.appendChild(button('Join team', function () { answer(true); })); f.appendChild(button('Decline', function () { answer(false); }));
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
    } else { $('in').hidden = !list.length; $('joinf').hidden = !!list.length; $('erase').hidden = j.user.role !== 'student'; invites(j.invites); }
    $('cls').textContent = '';
    list.forEach(function (c) { $('cls').add(new Option(c.name + (c.closed ? ' (closed)' : ''), c.id)); });
    if (was && list.some(function (c) { return c.id === was; })) $('cls').value = was;
    pick();
  }

  function form(id, fn) { if ($(id)) $(id).addEventListener('submit', function (ev) { ev.preventDefault(); say(''); fn(); }); }
  function refreshMe() { return call('me').then(show); }
  form('joinf', function () { call('join', { code: $('code').value.trim(), nickname: $('nick').value }).then(function (j) { $('code').value = ''; show(j); }).catch(fail); });
  form('teamf', function () { call('team', { classId: classId(), name: $('tname').value, emails: $('mates').value.split(/[\s,;]+/) }).then(function (j) { show(j); say('Invites saved.'); }).catch(fail); });
  form('nickf', function () { call('nickname', { classId: classId(), nickname: $('nick2').value }).then(function (j) { show(j); say('Nickname changed.'); }).catch(fail); });
  form('newf', function () { call('createClass', { name: $('cname').value }).then(function (c) { $('cname').value = ''; return refreshMe().then(function () { $('cls').value = c.id; pick(); }); }).catch(fail); });
  form('csvf', function () { var id = classId(); if (!confirm('Replace the class list? Anyone not in this file is shut out.')) return; $('csv').files[0].text().then(function (t) { return call('roster', { classId: id, csv: t }); }).then(function (j) { $('csvf').reset(); say(j.added + ' emails on the list.'); board(); people(); }).catch(fail); });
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
  if ($('leave')) $('leave').addEventListener('click', function () { if (!confirm('Leave this team?')) return; say(''); call('leaveTeam', { classId: classId() }).then(function (j) { show(j); say('You left the team.'); }).catch(fail); });
  if ($('deleteme')) $('deleteme').addEventListener('click', function () {
    if (!confirm('Permanently delete your name, email, teams and scores from all classes?')) return;
    call('deleteMe').then(function () { keep(''); data = null; signedOut(); say('Your data is deleted.'); }).catch(fail);
  });
  if ($('more')) $('more').addEventListener('click', function () { $('joinf').hidden = false; $('joinf').scrollIntoView(); });
  if ($('export')) $('export').addEventListener('click', function () {
    var name = current().name;
    call('export', { classId: classId() }).then(function (j) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + j.csv], { type: 'text/csv' }));
      a.download = name.replace(/[^\w -]+/g, ' ') + ' results.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }).catch(fail);
  });
  $('out').addEventListener('click', function () { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); call('logout').catch(function () {}).then(function () { keep(''); data = null; say(''); signedOut(); }); });
  if (token) refreshMe().catch(function (e) { fail(e); signedOut(); }); else signedOut();
})();
