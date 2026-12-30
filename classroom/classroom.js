(function () {
  var $ = function (i) { return document.getElementById(i); }, C = window.CLASSROOM, TEACH = document.body.getAttribute('data-mode') === 'teacher';
  var KEY = 'aiprof.classroom.token', token = '', data = null;
  try { token = localStorage.getItem(KEY) || ''; } catch (e) {}
  function keep(t) { token = t; try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} }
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
    if (!C.clientId) return say('Sign-in is not switched on yet.', true);
    function draw() {
      google.accounts.id.initialize({ client_id: C.clientId, callback: function (r) { call('login', { credential: r.credential }).then(function (j) { keep(j.token); say(''); show(j); }).catch(fail); } });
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
    if (TEACH) $('ccode').textContent = c.code;
    else {
      $('nick2').value = c.nickname;
      $('team').textContent = c.team ? c.team.name + ': ' + c.team.emails.join(', ') : 'No team yet.';
      $('tnamerow').hidden = !!c.team; $('mates').value = '';
    }
    board();
  }

  function show(j) {
    var was = data && classId(); data = j;
    $('signin').hidden = true; $('app').hidden = $('who').hidden = false;
    $('who').firstChild.textContent = j.user.email;
    var list = TEACH ? j.teaching : j.classes;
    if (TEACH) {
      var t = j.user.role !== 'student'; $('t').hidden = !t; $('notteacher').hidden = t; $('addt').hidden = j.user.role !== 'owner'; $('one').hidden = !list.length;
    } else { $('in').hidden = !list.length; $('joinf').hidden = !!list.length; }
    $('cls').textContent = '';
    list.forEach(function (c) { $('cls').add(new Option(c.name, c.id)); });
    if (was && list.some(function (c) { return c.id === was; })) $('cls').value = was;
    pick();
  }

  function form(id, fn) { if ($(id)) $(id).addEventListener('submit', function (ev) { ev.preventDefault(); say(''); fn(); }); }
  function refreshMe() { return call('me').then(show); }
  form('joinf', function () { call('join', { code: $('code').value.trim(), nickname: $('nick').value }).then(function (j) { $('code').value = ''; show(j); }).catch(fail); });
  form('teamf', function () { call('team', { classId: classId(), name: $('tname').value, emails: $('mates').value.split(/[\s,;]+/) }).then(function (j) { show(j); say('Team saved.'); }).catch(fail); });
  form('nickf', function () { call('nickname', { classId: classId(), nickname: $('nick2').value }).then(function (j) { show(j); say('Nickname changed.'); }).catch(fail); });
  form('newf', function () { call('createClass', { name: $('cname').value }).then(function (c) { $('cname').value = ''; return refreshMe().then(function () { $('cls').value = c.id; pick(); }); }).catch(fail); });
  form('csvf', function () { var id = classId(); $('csv').files[0].text().then(function (t) { return call('roster', { classId: id, csv: t }); }).then(function (j) { $('csvf').reset(); say(j.added + ' emails on the list.'); }).catch(fail); });
  form('remf', function () { call('removeFromTeam', { classId: classId(), email: $('rem').value }).then(function () { $('remf').reset(); say('Removed.'); board(); }).catch(fail); });
  form('addt', function () { call('addTeacher', { email: $('tmail').value }).then(function () { $('addt').reset(); say('Teacher added.'); }).catch(fail); });
  $('cls').addEventListener('change', pick);
  $('refresh').addEventListener('click', board);
  if ($('more')) $('more').addEventListener('click', function () { $('joinf').hidden = false; $('joinf').scrollIntoView(); });
  if ($('export')) $('export').addEventListener('click', function () {
    var name = current().name;
    call('export', { classId: classId() }).then(function (j) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + j.csv], { type: 'text/csv' }));
      a.download = name.replace(/[^\w -]+/g, ' ') + ' results.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }).catch(fail);
  });
  $('out').addEventListener('click', function () { call('logout').catch(function () {}).then(function () { keep(''); data = null; say(''); signedOut(); }); });
  if (token) refreshMe().catch(function (e) { fail(e); signedOut(); }); else signedOut();
})();
