/* SIM-021 Cut Through: the team phone (screens T-0 to T-8, spec S05 and S06).
   The phone turns sticky counts into a ladder. Results reach the teacher only if the phone is signed in to the classroom. State is kept in localStorage
   under cutthrough.team.v1 and cleared by "New class". MIT licence. */
(function () {
  'use strict';
  var CT = window.CT, KEY = 'cutthrough.team.v1';
  var view = document.getElementById('view'), ctx = document.getElementById('ctx');
  var S = load();
  var errs = {}, msg = '', LOCK = null;
  // The class code fixes class size and team count; the team number picks the usual brand if no brief QR did.
  function applyLock() {
    if (S.C !== LOCK.size) S.counts = CT.lensCounts(LOCK.size);
    S.C = LOCK.size; S.N = LOCK.teams; if (!S.b) S.b = CT.DEAL[LOCK.team - 1]; save();
  }

  function fresh(b) {
    var C = 60;
    return { v: 1, b: b || null, C: C, N: CT.teamCount(C), s: 6, counts: CT.lensCounts(C), medium: null, targetLenses: [], keyLine: '',
      t1: { n: 0, x: 0, o: 0, m: 0, a: 0, nv: 0, mv: 0 }, tools: [], k2: null, target: null,
      t2: { n2: 0, x2: 0, o2: 0, m2: 0, nv2: 0, mv2: 0, y2: 0, v: null, c: 0, d: 0, p: 0, h: 0, cpn: 0, cm: 0, rep: 0, printed: false, onevoice: null },
      scr: 'T0', savedAt: null };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* storage blocked or damaged */ }
    return null;
  }
  function save() { S.savedAt = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hashBrand() { var m = /(?:^|[#&])b=([1-5][ABC])/i.exec(location.hash || ''); return m ? m[1].toUpperCase() : null; }

  // Start: the brief QR names the brand. A different brand in the address than the saved one asks first.
  var hb = hashBrand();
  if (!S) S = fresh(hb);
  else if (hb && S.b && hb !== S.b) {
    if (confirm('This phone holds a game for ' + CT.BRANDS[S.b].name + '. Start a new game for ' + CT.BRANDS[hb].name + '? The old tallies will be cleared.')) S = fresh(hb);
  } else if (hb && !S.b) S.b = hb;

  function brand() { return S.b ? CT.BRANDS[S.b] : null; }
  function words(s) { return String(s).trim().split(/\s+/).filter(Boolean); }
  // Each screen is a history entry, so the phone's Back button goes to the previous screen instead of leaving the game.
  var ORDER = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8'];
  function go(scr, fromHistory) {
    if (!fromHistory && scr !== S.scr) { try { history.pushState({ ct: scr }, '', location.href); } catch (e) { /* file: or sandbox */ } }
    S.scr = scr; errs = {}; msg = ''; save(); render(); window.scrollTo(0, 0); var h = view.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }

  function stepper(id, label, hint, val, err) {
    return '<div class="stp"><label class="q" for="i_' + id + '">' + esc(label) + (hint ? '<small>' + esc(hint) + '</small>' : '') + '</label>' +
      '<div class="ctl"><button type="button" class="quiet" data-dec="' + id + '" aria-label="One less: ' + esc(label) + '">\u2212</button>' +
      '<input id="i_' + id + '" type="text" inputmode="numeric" pattern="[0-9]*" value="' + esc(val) + '" data-num="' + id + '" aria-describedby="e_' + id + '">' +
      '<button type="button" class="quiet" data-inc="' + id + '" aria-label="One more: ' + esc(label) + ' (hold to add 5)">+</button></div>' +
      '<div class="e err" id="e_' + id + '" aria-live="polite">' + (err ? esc(err) : '') + '</div></div>';
  }
  function yn(id, label, val) {
    return '<div class="lbl">' + esc(label) + '</div><div class="seg" role="group" aria-label="' + esc(label) + '">' +
      '<button type="button" data-yn="' + id + '" data-val="1" aria-pressed="' + (val === true) + '">Yes</button>' +
      '<button type="button" data-yn="' + id + '" data-val="0" aria-pressed="' + (val === false) + '">No</button></div>';
  }
  function ladderHTML(L, names, lost) {
    var vals = [L.E, L.R, L.K, L.D, names[4] === 'Will do' ? L.Y : L.A], max = Math.max(1, vals[0], vals[1]);
    var rt = [null].concat(L.ratios);
    return '<ul class="lad" aria-label="Ladder">' + names.map(function (nm, i) {
      var w = Math.round(100 * vals[i] / max), stepIdx = i - 1, isLost = stepIdx >= 0 && CT.STEPS[stepIdx] === lost;
      return '<li class="' + (isLost ? 'lost' : '') + '"><span class="nm">' + nm + '</span><span class="bar"><i style="width:' + w + '%"></i><b>' + vals[i] + '</b></span>' +
        '<span class="rt">' + (i === 0 ? '' : (rt[i] === null ? 'n/a' : rt[i] + '%')) + '</span></li>';
    }).join('') + '</ul><p class="note">Percentages are each step out of the step above it (Knew the action and Will do are out of Linked). ' +
      'Steps: Attention ' + fmt(L.ratios[0]) + ', Linking ' + fmt(L.ratios[1]) + ', Meaning ' + fmt(L.ratios[2]) + ', ' + (names[4] === 'Will do' ? 'Will do ' : 'Action ') + fmt(L.ratios[3]) + '.</p>';
  }
  function fmt(v) { return v === null ? 'n/a' : v + '%'; }

  function t1Result() {
    return CT.ladder1({ medium: S.medium, counts: S.counts, C: S.C, s: S.s, targetLenses: S.targetLenses, n: S.t1.n, x: S.t1.x, o: S.t1.o, m: S.t1.m, a: S.t1.a, nv: S.t1.nv, mv: S.t1.mv });
  }
  function t2Input() {
    var t = S.t2;
    return { medium: S.medium, counts: S.counts, C: S.C, s: S.s, tools: S.tools, k2: S.k2, v: t.v, c: t.c, d: t.d, p: t.p, h: t.h, printed: !!t.printed,
      n2: t.n2, x2: t.x2, o2: t.o2, m2: t.m2, nv2: t.nv2, mv2: t.mv2, y2: t.y2, cpn: S.tools.indexOf('SP') >= 0 ? t.cpn : 0, cm: S.tools.indexOf('SP') >= 0 ? t.cm : 0, rep: t.rep, onevoice: !!t.onevoice };
  }
  function t2Result(r1) { return CT.ladder2(t2Input(), Object.assign({}, r1, { n: S.t1.n, m: S.t1.m, nv: S.t1.nv, mv: S.t1.mv })); }

  // ---------------------------------------------------------------- screens
  var SCR = {};
  SCR.T0 = function () {
    var b = brand(), N = CT.teamCount(S.C);
    var pick = '';
    if (!b) {
      pick = '<p class="err">No brief code found. Scan the QR on your brief card, or pick your brand here.</p><label class="lbl" for="pickb">Your brand</label><select id="pickb"><option value="">Choose your brand</option>' +
        CT.DEAL.map(function (c, i) { return '<option value="' + c + '">Team ' + (i + 1) + ' (usual): ' + c + ' ' + esc(CT.BRANDS[c].name) + '</option>'; }).join('') + '</select>';
    }
    var lc = S.counts;
    return '<p class="eyebrow">T-0 Brief loaded</p><h1>' + (b ? esc(b.name) : 'Cut Through') + '</h1>' +
      (b ? '<p><span class="chip gold">' + esc(S.b) + '</span> ' + esc(CT.CATS[CT.catOf(S.b)].long) + (b.hi ? ' <span lang="hi">' + esc(b.hi) + '</span> <span class="note">(' + esc(b.tr) + ')</span>' : '') + '</p>' : '') + pick +
      '<div class="sheet"><p class="note">Copy these from the projector (P-1). They decide how many people your medium reaches.</p>' +
      '<p>Class size ' + S.C + ', ' + S.N + ' teams (set by your class code).</p>' +
      stepper('s', 'Our team size', '4 to 6', S.s, errs.s) +
      '<div class="lbl">Lens counts (from P-1)</div>' +
      stepper('cT', 'T Town student', '', lc.T, errs.cT) + stepper('cS', 'S Town shopkeeper', '', lc.S, errs.cS) +
      stepper('cF', 'F Village farmer', '', lc.F, errs.cF) + stepper('cM', 'M Village young mother', '', lc.M, errs.cM) +
      '<p class="note">Lens counts add up to ' + (lc.T + lc.S + lc.F + lc.M) + '. Suggested for ' + S.C + ': T ' + CT.lensCounts(S.C).T + ', S ' + CT.lensCounts(S.C).S + ', F ' + CT.lensCounts(S.C).F + ', M ' + CT.lensCounts(S.C).M + '. <button type="button" class="link" id="reset0">Use these</button></p></div>' +
      (msg ? '<p class="err" role="alert">' + esc(msg) + '</p>' : '') +
      '<div class="bottombar"><button type="button" class="primary" id="go0">Next: choose our medium</button></div>';
  };
  SCR.T1 = function () {
    var wc = words(S.keyLine).length;
    return '<p class="eyebrow">T-1 Medium and key line</p><h1>One medium, one idea</h1>' +
      '<p>Pick the medium for Touch 1, tick the lenses you are talking to, and type your key message exactly as on your Intent card.</p>' +
      '<div class="tiles" role="group" aria-label="Medium">' + ['HO', 'RA', 'WA', 'RE'].map(function (k) {
        var m = CT.MEDIA[k], reach = CT.exposure(k, S.counts, S.C, S.s);
        return '<button type="button" class="tile" data-med="' + k + '" aria-pressed="' + (S.medium === k) + '"><span>' + m.name + ' <small>' + m.slot + '. Reaches ' + m.lenses.join(', ') + ': about ' + reach + ' classmates.</small></span><span>₹' + CT.lakh(m.cost) + ' lakh</span></button>';
      }).join('') + '</div>' + (errs.medium ? '<p class="err">' + esc(errs.medium) + '</p>' : '') +
      '<div class="lbl">Who are we talking to?</div><div class="seg" role="group" aria-label="Target lenses">' + CT.LENSES.map(function (l) {
        return '<button type="button" data-lens="' + l + '" aria-pressed="' + (S.targetLenses.indexOf(l) >= 0) + '">' + l + '<span class="sr"> ' + CT.LENS_NAME[l] + '</span></button>';
      }).join('') + '</div><p class="note">T town student, S town shopkeeper, F village farmer, M village young mother.</p>' +
      '<label class="lbl" for="key">Our ONE key message (8 words or fewer)</label><input type="text" id="key" maxlength="80" autocomplete="off" value="' + esc(S.keyLine) + '">' +
      '<p class="note' + (wc > 8 ? ' err' : '') + '" id="wc" aria-live="polite">' + wc + ' of 8 words.' + (errs.key ? ' <span class="err">' + esc(errs.key) + '</span>' : (wc > 8 ? ' Too long: cut it to 8 words, one idea.' : '')) + '</p>' +
      (S.medium === 'RA' || S.medium === 'RE' ? '<div class="sheet"><p><b>Rehearse: 10 seconds.</b> ' + (S.medium === 'RA' ? 'Up to 25 words, read by the Announcer.' : 'Up to 12 spoken words, acted at the front.') + '</p>' + watchHTML(10) + '</div>' : '') +
      '<div class="bottombar"><button type="button" class="primary" id="go1">Save and go to Launch Day</button><button type="button" class="quiet" data-go="T0">Back</button></div>';
  };
  SCR.T2 = function () {
    return '<p class="eyebrow">T-2</p><h1>Launch Day: watch the projector</h1><p>Phone face down. Follow the Editor and the projector. Recall: every member writes stickies too, but never about your own brand.</p>' +
      '<div class="meant">You meant: ' + esc(S.keyLine || '(no key line saved)') + '</div>' +
      '<p class="note">Medium: ' + (S.medium ? CT.MEDIA[S.medium].name : 'none') + '. Turn the phone over again at Feedback (about 24:00).</p>' +
      '<div class="bottombar"><button type="button" class="primary" data-go="T3">Feedback: enter Tally 1</button><button type="button" class="quiet" data-go="T1">Back</button></div>';
  };
  SCR.T3 = function () {
    var t = S.t1;
    return '<p class="eyebrow">T-3 Tally 1</p><h1>Count your yellow stickies</h1><div class="meant">You meant: ' + esc(S.keyLine) + '</div>' +
      '<p class="note">Sticky Judge calls the counts; Media Planner enters them. Rule for disputes: would a stranger reading the sticky and your Intent card say it is the same idea?</p>' +
      stepper('n', 'Named (n)', 'Stickies naming us, about our ad', t.n, errs.n) +
      stepper('x', 'Given to a rival (x)', 'Our ad, rival\u2019s name', t.x, errs.x) +
      stepper('o', 'Unclaimed but ours (o)', '"?" stickies the category agrees are ours', t.o, errs.o) +
      stepper('m', 'Message right (m)', 'Of n: our key idea, any words', t.m, errs.m) +
      stepper('a', 'Action right (a)', 'Of n: states our action', t.a, errs.a) +
      '<details' + (t.nv || t.mv || errs.nv || errs.mv ? ' open' : '') + '><summary>Village counts (lens F or M)</summary><div>' +
      stepper('nv', 'Village (nv)', 'Of n: lens letter F or M', t.nv, errs.nv) +
      stepper('mv', 'Village message right (mv)', 'Of nv: message right', t.mv, errs.mv) + '</div></details>' +
      '<div class="bottombar"><button type="button" class="primary" id="go3">See our ladder</button><button type="button" class="quiet" data-go="T2">Back</button></div>';
  };
  // Touch results go to the class record when this phone is signed in to the classroom.
  function record(touch, names, values, detail) {
    if (window.ClassScore) ClassScore.report({ sim: 'sim-021', run: S.b + '-' + ClassScore.today(), stages: names.map(function (n, i) { return ['Touch ' + touch + ' ' + n, values[i + 1], values[0], detail]; }) });
  }
  SCR.T4 = function () {
    var r = t1Result();
    record(1, ['Noticed', 'Linked', 'Decoded', 'Knew action'], [r.E, r.R, r.K, r.D, r.A], 'medium=' + S.medium + '; lost at=' + r.step);
    return '<p class="eyebrow">T-4 Ladder 1</p><h1>What Bhoomipur took away</h1><div class="meant">You meant: ' + esc(S.keyLine) + '</div>' +
      '<p class="lost-h" role="status">Where you lost them: ' + r.step + '</p><p>' + esc(r.stepText) + '</p>' +
      ladderHTML(r, ['Exposed', 'Noticed', 'Linked', 'Decoded', 'Knew action'], r.step) +
      (r.warnRE ? '<p class="warnmsg">' + esc(CT.RE_WARN) + '</p>' : '') +
      r.flags.map(function (f) { return '<p class="flag">' + esc(f.text) + '</p>'; }).join('') +
      '<p>' + esc(r.costLine) + '</p><p class="note">Copy the five numbers on your Touch 1 ladder strip and tape it under your medium\u2019s column on the board.</p>' +
      '<div class="bottombar"><button type="button" class="primary" data-go="T5">Touch 2: choose tools</button><button type="button" data-go="T8">Numbers for the strip</button><button type="button" class="quiet" data-go="T3">Edit Tally 1</button></div>';
  };
  SCR.T5 = function () {
    var need = CT.toolsNeeded(S.s);
    return '<p class="eyebrow">T-5 Tools</p><h1>Pick ' + (need === 1 ? 'one tool' : 'two tools') + '</h1>' +
      '<p>Look at where your ladder broke. Every piece must carry your key line and your picture cue (One Voice).</p><div class="meant">Key line: ' + esc(S.keyLine) + '</div>' +
      '<div class="tiles" role="group" aria-label="Tools">' + CT.TOOL_ORDER.map(function (k) {
        var t = CT.TOOLS[k], on = S.tools.indexOf(k) >= 0;
        return '<button type="button" class="tile" data-tool="' + k + '" aria-pressed="' + on + '"><span>' + t.name + '<small>' + TOOL_LINE[k] + '</small></span><span>' + (t.cost === null ? 'as medium' : '₹' + CT.lakh(t.cost) + ' lakh') + '</span></button>';
      }).join('') + '</div><p class="note" aria-live="polite">' + S.tools.length + ' of ' + need + ' chosen.</p>' +
      (S.tools.indexOf('AD') >= 0 ? '<div class="lbl">Ad again: which medium?</div><div class="seg" role="group" aria-label="Medium for the re-run">' + ['HO', 'RA', 'WA', 'RE'].map(function (k) { return '<button type="button" data-k2="' + k + '" aria-pressed="' + (S.k2 === k) + '">' + CT.MEDIA[k].name + '</button>'; }).join('') + '</div>' + (S.k2 === S.medium ? '<p class="note">Same medium as Touch 1: repetition, not new reach.</p>' : '') : '') +
      '<div class="lbl">We targeted (write it on the Touch 2 strip)</div><div class="seg" role="group" aria-label="Step we target">' + CT.STEPS.map(function (s) { return '<button type="button" data-target="' + s + '" aria-pressed="' + (S.target === s) + '">' + s + '</button>'; }).join('') + '</div>' +
      (errs.tools ? '<p class="err" role="alert">' + esc(errs.tools) + '</p>' : '') +
      (S.tools.indexOf('PS') >= 0 ? '<div class="sheet"><p><b>Personal selling: 45 seconds a table.</b> Ask one question about their need, then answer the objection.</p>' + watchHTML(45) + '</div>' : '') +
      '<div class="bottombar"><button type="button" class="primary" id="go5">Market Day done: enter Tally 2</button><button type="button" class="quiet" data-go="T4">Back</button></div>';
  };
  var TOOL_LINE = {
    AD: 'Fix your ad; plays in Evening broadcast 2. Moves Attention and Linking if fixed.',
    PS: 'Visit 2 tables, 45 s each, answer an objection. Moves Meaning; few people.',
    SP: 'Up to 6 coupons with one offer. Moves Action now.',
    PR: 'A press note of 30 words to the Editor by 33:00. Attention and trust, if printed.',
    DM: 'Up to 4 addressed chits with a reply box. Action from chosen people.',
    SH: 'Up to 2 posts others may pass on. Attention through people who choose to share.'
  };
  SCR.T6 = function () {
    var t = S.t2, has = function (k) { return S.tools.indexOf(k) >= 0; };
    if (t.v === null) t.v = CT.defaultVisited(S.C, S.N);
    var extra = '';
    if (has('PS')) extra += stepper('v', 'People at the tables visited', 'Default: two tables', t.v, errs.v);
    if (has('SP')) extra += stepper('c', 'Coupons handed out', '0 to 6', t.c, errs.c) + stepper('cpn', 'Coupons attached under our stickies', 'On our blue pile', t.cpn, errs.cpn) + stepper('cm', 'Of those, message right', '', t.cm, errs.cm);
    if (has('DM')) extra += stepper('d', 'Direct chits sent', '0 to 4', t.d, errs.d) + stepper('rep', 'Chits returned with Reply ticked', '', t.rep, errs.rep);
    if (has('SH')) extra += stepper('p', 'Posts handed out', '0 to 2', t.p, errs.p) + stepper('h', 'Share lines filled on our posts', '0 to 8', t.h, errs.h);
    if (has('PR')) extra += yn('printed', 'Did the Editor print our press note?', t.printed);
    return '<p class="eyebrow">T-6 Tally 2</p><h1>Count your blue stickies</h1><div class="meant">You meant: ' + esc(S.keyLine) + '</div>' +
      '<p class="note">Tools: ' + S.tools.map(function (k) { return CT.TOOLS[k].name + (k === 'AD' && S.k2 ? ' (' + CT.MEDIA[S.k2].name + ')' : ''); }).join(' + ') + '</p>' +
      stepper('n2', 'Named (n)', 'Stickies naming us, about our ad', t.n2, errs.n2) +
      stepper('x2', 'Given to a rival (x)', 'Our ad, rival\u2019s name', t.x2, errs.x2) +
      stepper('o2', 'Unclaimed but ours (o)', '', t.o2, errs.o2) +
      stepper('m2', 'Message right (m)', 'Of n', t.m2, errs.m2) +
      stepper('y2', 'Will do: Y (y)', 'Of n: marked Y', t.y2, errs.y2) +
      '<details' + (t.nv2 || t.mv2 || errs.nv2 || errs.mv2 ? ' open' : '') + '><summary>Village counts (lens F or M)</summary><div>' +
      stepper('nv2', 'Village (nv)', 'Of n', t.nv2, errs.nv2) + stepper('mv2', 'Village message right (mv)', 'Of nv', t.mv2, errs.mv2) + '</div></details>' +
      (extra ? '<div class="lbl">Your tools</div>' + extra : '') +
      yn('onevoice', 'One Voice: did every piece carry our key line and picture cue?', t.onevoice) + (errs.onevoice ? '<p class="err">' + esc(errs.onevoice) + '</p>' : '') +
      (msg ? '<p class="warnmsg" role="alert">' + esc(msg) + '</p>' : '') +
      '<div class="bottombar"><button type="button" class="primary" id="go6">See both ladders</button><button type="button" class="quiet" data-go="T5">Back</button></div>';
  };
  SCR.T7 = function () {
    var r1 = t1Result(), r2 = t2Result(r1);
    record(2, ['Noticed', 'Linked', 'Decoded', 'Will do'], [r2.E, r2.R, r2.K, r2.D, r2.Y], 'tools=' + S.tools.join('+') + '; lost at=' + r2.step);
    var rows = [['Exposed', r1.E, r2.E, null], ['Noticed', r1.R, r2.R, 0], ['Linked', r1.K, r2.K, 1], ['Decoded', r1.D, r2.D, 2], ['Knew action / Will do', r1.A, r2.Y, 3]];
    var tbl = '<div class="tbl"><table class="cmp"><caption class="sr">Touch 1 and Touch 2 ladders</caption><tr><th>Step</th><th>Touch 1</th><th>Touch 2</th><th>Change in the step %</th></tr>' + rows.map(function (rw) {
      var i = rw[3], c = i === null ? null : r2.change[i];
      var cs = i === null ? '' : (c === null ? 'n/a' : (c > 0 ? '\u25B2 up ' + c : c < 0 ? '\u25BC down ' + (-c) : 'no change') + (c !== null ? ' pts' : ''));
      return '<tr><td>' + rw[0] + '</td><td>' + rw[1] + (i === null ? '' : ' <span class="note">(' + fmt(r1.ratios[i]) + ')</span>') + '</td><td>' + rw[2] + (i === null ? '' : ' <span class="note">(' + fmt(r2.ratios[i]) + ')</span>') + '</td><td>' + cs + '</td></tr>';
    }).join('') + '</table></div><p class="note">Knew the action (Touch 1) vs Will do (Touch 2): the last step changes meaning between touches.</p>';
    return '<p class="eyebrow">T-7 Ladder 2 vs 1</p><h1>Before and after</h1><div class="meant">You meant: ' + esc(S.keyLine) + '</div>' +
      '<p class="lost-h" role="status">Where you lost them now: ' + r2.step + '</p><p>' + esc(r2.stepText) + '</p>' +
      ladderHTML(r2, ['Exposed', 'Noticed', 'Linked', 'Decoded', 'Will do'], r2.step) + tbl +
      (r2.warnRE ? '<p class="warnmsg">' + esc(CT.RE_WARN) + '</p>' : '') +
      '<h2>What your tools did</h2>' + r2.notes.map(function (n) { return '<p class="flag"><b>' + (n.tool === 'OV' ? 'One Voice' : CT.TOOLS[n.tool].name) + ':</b> ' + esc(n.text) + '</p>'; }).join('') +
      r2.flags.map(function (f) { return '<p class="flag">' + esc(f.text) + '</p>'; }).join('') +
      '<p>' + esc(r2.costLine) + '</p>' +
      '<div class="bottombar"><button type="button" class="primary" data-go="T8">Numbers for the strips</button><button type="button" class="quiet" data-go="T6">Edit Tally 2</button></div>';
  };
  SCR.T8 = function () {
    var r1 = t1Result(), done2 = S.scrDone2, r2 = done2 ? t2Result(r1) : null;
    return '<p class="eyebrow">T-8 Numbers for the strips</p><h1>Copy these in marker</h1>' +
      '<div class="sheet"><p class="lbl">Touch 1: ' + (S.medium ? CT.MEDIA[S.medium].name : '') + '</p><p class="strip">' + [r1.E, r1.R, r1.K, r1.D, r1.A].join(' / ') + '</p><p class="strip" style="font-size:24px">Lost at ' + r1.step + '</p><p class="note">Exposed / Noticed / Linked / Decoded / Knew action</p></div>' +
      (r2 ? '<div class="sheet"><p class="lbl">Touch 2: ' + S.tools.map(function (k) { return CT.TOOLS[k].name; }).join(' + ') + (S.target ? ', targeted ' + S.target : '') + '</p><p class="strip">' + [r2.E, r2.R, r2.K, r2.D, r2.Y].join(' / ') + '</p><p class="strip" style="font-size:24px">Lost at ' + r2.step + '. One Voice ' + (S.t2.onevoice ? 'Y' : 'N') + '</p><p class="note">Exposed / Noticed / Linked / Decoded / Will do. Tape this strip under each of your tool columns.</p></div>' : '<p class="note">Touch 2 numbers appear here after Tally 2.</p>') +
      '<div class="bottombar"><button type="button" class="primary" data-go="' + (r2 ? 'T7' : 'T4') + '">Back to the ladder</button></div>';
  };

  function watchHTML(sec) {
    return '<div class="row"><span class="big" id="watch" data-sec="' + sec + '" aria-live="off">' + sec + '</span><button type="button" id="watchGo">Start ' + sec + ' s</button></div>';
  }
  var watchT = null;
  function startWatch() {
    var el = document.getElementById('watch'); if (!el) return;
    var sec = +el.getAttribute('data-sec'), end = Date.now() + sec * 1000;
    clearInterval(watchT);
    watchT = setInterval(function () {
      var e2 = document.getElementById('watch'); if (!e2) { clearInterval(watchT); return; }
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); e2.textContent = left;
      if (left === 0) { clearInterval(watchT); e2.textContent = 'Time'; }
    }, 200);
  }

  // ---------------------------------------------------------------- state from inputs
  function setNum(id, v) {
    v = Math.max(0, v);
    if (id === 'C') {
      // Keep the suggested counts in step with the class size until someone edits them by hand.
      var oldC = S.C, lc = CT.lensCounts(oldC);
      var same = CT.LENSES.every(function (l) { return S.counts[l] === lc[l]; });
      if (same) S.counts = CT.lensCounts(v);
      if (S.N === CT.teamCount(oldC)) S.N = CT.teamCount(v);
      S.C = v;
    }
    else if (id === 'N') S.N = v;
    else if (id === 's') S.s = v;
    else if (/^c[TSFM]$/.test(id)) S.counts[id.charAt(1)] = v;
    else if (S.t1.hasOwnProperty(id)) S.t1[id] = v;
    else if (S.t2.hasOwnProperty(id)) S.t2[id] = v;
  }
  function readInputs() {
    var bad = false;
    Array.prototype.forEach.call(view.querySelectorAll('[data-num]'), function (inp) {
      var id = inp.getAttribute('data-num'), raw = inp.value.trim();
      if (!/^\d+$/.test(raw)) { errs[id] = 'Use a whole number (0, 1, 2 ...).'; bad = true; return; }
      setNum(id, parseInt(raw, 10));
    });
    return !bad;
  }

  function validate0() {
    errs = {}; msg = '';
    if (!readInputs()) return false;
    if (S.C < 10 || S.C > 150) errs.C = 'Class size should be between 10 and 150.';
    if (S.N < 1 || S.N > 15) errs.N = 'Between 1 and 15 teams.';
    if (S.s < 1 || S.s > 10) errs.s = 'Use a team size from 1 to 10 (usually 4 to 6).';
    else if (S.s >= S.C) errs.s = 'Team size must be smaller than the class.';
    var sum = S.counts.T + S.counts.S + S.counts.F + S.counts.M;
    if (sum !== S.C) msg = 'The four lens counts add up to ' + sum + ', not ' + S.C + '. Copy them from the projector, or tap "Use these".';
    var p = document.getElementById('pickb');
    if (p && p.value) S.b = p.value;
    if (!S.b) msg = 'Choose your brand first.';
    return !Object.keys(errs).length && !msg;
  }

  // ---------------------------------------------------------------- render and events
  function render() {
    var b = brand();
    ctx.textContent = b ? S.b + ' ' + b.name : 'Team phone';
    view.innerHTML = (SCR[S.scr] || SCR.T0)();
  }
  view.addEventListener('click', function (e) {
    var el = e.target.closest('button'); if (!el) return;
    var d = el.dataset;
    if (d.go) { if (d.go === 'T8' && S.scr === 'T7') S.scrDone2 = true; go(d.go); return; }
    if (d.dec || d.inc) {
      var id = d.dec || d.inc, inp = document.getElementById('i_' + id);
      if (el.dataset.held === '1') { el.dataset.held = ''; return; }
      var cur = /^\d+$/.test(inp.value.trim()) ? parseInt(inp.value, 10) : 0;
      cur = Math.max(0, cur + (d.inc ? 1 : -1)); inp.value = cur; setNum(id, cur); save();
      if (id === 'C') render();
      return;
    }
    if (d.med) { S.medium = d.med; keepKey(); delete errs.medium; save(); render(); return; }
    if (d.lens) { var i = S.targetLenses.indexOf(d.lens); if (i >= 0) S.targetLenses.splice(i, 1); else S.targetLenses.push(d.lens); keepKey(); save(); render(); return; }
    if (d.tool) {
      var need = CT.toolsNeeded(S.s), j = S.tools.indexOf(d.tool);
      if (j >= 0) S.tools.splice(j, 1);
      else if (S.tools.length < need) S.tools.push(d.tool);
      else { S.tools.shift(); S.tools.push(d.tool); }
      if (S.tools.indexOf('AD') < 0) S.k2 = null;
      save(); render(); return;
    }
    if (d.k2) { S.k2 = d.k2; save(); render(); return; }
    if (d.target) { S.target = d.target; save(); render(); return; }
    if (d.yn) { readInputs(); S.t2[d.yn] = d.val === '1'; save(); render(); return; }
    if (el.id === 'watchGo') { startWatch(); return; }
    if (el.id === 'reset0') { readInputs(); S.counts = CT.lensCounts(S.C); errs = {}; save(); render(); return; }
    if (el.id === 'go0') { if (validate0()) go('T1'); else render(); return; }
    if (el.id === 'go1') {
      keepKey(); errs = {};
      if (!S.medium) errs.medium = 'Choose one medium.';
      if (!words(S.keyLine).length) errs.key = 'Type your key message.';
      else if (words(S.keyLine).length > 8) errs.key = 'Cut it to 8 words or fewer: one idea.';
      if (Object.keys(errs).length) { render(); return; }
      go('T2'); return;
    }
    if (el.id === 'go3') {
      errs = {};
      if (!readInputs()) { render(); return; }
      var t = S.t1, v = CT.validate1({ C: S.C, s: S.s, n: t.n, x: t.x, o: t.o, m: t.m, a: t.a, nv: t.nv, mv: t.mv });
      v.forEach(function (x) { if (!errs[x.k]) errs[x.k] = x.text; });
      if (v.length) { render(); return; }
      go('T4'); return;
    }
    if (el.id === 'go5') {
      errs = {}; var need2 = CT.toolsNeeded(S.s);
      if (S.tools.length !== need2) errs.tools = 'Choose exactly ' + need2 + (need2 === 1 ? ' tool (team of 4).' : ' tools.');
      else if (S.tools.indexOf('AD') >= 0 && !S.k2) errs.tools = 'Ad again needs a medium.';
      if (errs.tools) { render(); return; }
      go('T6'); return;
    }
    if (el.id === 'go6') {
      errs = {}; msg = '';
      if (!readInputs()) { render(); return; }
      if (S.t2.onevoice === null) errs.onevoice = 'Say Yes or No.';
      var res = CT.validate2(Object.assign(t2Input(), { cpn: S.t2.cpn, cm: S.t2.cm }));
      res.errs.forEach(function (x) { if (!errs[x.k]) errs[x.k] = x.text; });
      if (S.tools.indexOf('SP') >= 0 && S.t2.c > 6) errs.c = 'Six coupons at most.';
      if (S.tools.indexOf('DM') >= 0 && S.t2.d > 4) errs.d = 'Four chits at most.';
      if (S.tools.indexOf('SH') >= 0 && S.t2.p > 2) errs.p = 'Two posts at most.';
      if (S.tools.indexOf('SH') >= 0 && S.t2.h > 8) errs.h = 'Eight share lines at most.';
      if (Object.keys(errs).length) { if (res.warns.length) msg = res.warns.join(' '); render(); return; }
      S.scrDone2 = true; go('T7'); return;
    }
  });
  // Long press on plus adds 5 (S10 10.3).
  var holdT = null;
  view.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('[data-inc]'); if (!el) return;
    holdT = setTimeout(function () {
      var id = el.dataset.inc, inp = document.getElementById('i_' + id), cur = /^\d+$/.test(inp.value.trim()) ? parseInt(inp.value, 10) : 0;
      inp.value = cur + 5; setNum(id, cur + 5); save(); el.dataset.held = '1';
    }, 550);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { view.addEventListener(ev, function () { clearTimeout(holdT); }); });
  function keepKey() { var k = document.getElementById('key'); if (k) S.keyLine = words(k.value).join(' '); }
  view.addEventListener('input', function (e) {
    if (e.target.id === 'key') {
      // Never cut the text while someone is typing: that used to glue the next word onto the eighth.
      var w = words(e.target.value), over = w.length > 8;
      S.keyLine = w.join(' '); delete errs.key; save();
      var wc = document.getElementById('wc');
      if (wc) { wc.textContent = w.length + ' of 8 words.' + (over ? ' Too long: cut it to 8 words, one idea.' : ''); wc.className = over ? 'note err' : 'note'; }
    } else if (e.target.dataset.num) {
      var raw = e.target.value.trim();
      if (/^\d+$/.test(raw)) { setNum(e.target.dataset.num, parseInt(raw, 10)); save(); }
    }
  });
  // A typed class size refreshes the suggested lens counts and team count when the box is left.
  view.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.num === 'C' && /^\d+$/.test(e.target.value.trim())) render(); });
  document.getElementById('newClass').addEventListener('click', function () {
    if (confirm('Clear this phone\u2019s game and start a new class?')) { var bb = hashBrand() || null; S = fresh(bb); applyLock(); render(); window.scrollTo(0, 0); }
  });
  window.addEventListener('popstate', function (e) {
    var to = e.state && e.state.ct; if (!LOCK || !to || !SCR[to] || to === S.scr) return;
    // Forward through history may not skip a check: a later screen needs the brand, the medium and valid tallies.
    var ti = ORDER.indexOf(to), ok = true;
    if (ti >= 1 && !S.b) ok = false;
    if (ti >= 2 && (!S.medium || !words(S.keyLine).length || words(S.keyLine).length > 8)) ok = false;
    if (ti >= 4) { var t = S.t1; if (CT.validate1({ C: S.C, s: S.s, n: t.n, x: t.x, o: t.o, m: t.m, a: t.a, nv: t.nv, mv: t.mv }).length) ok = false; }
    if (ti >= 6 && S.tools.length !== CT.toolsNeeded(S.s)) ok = false;
    if (ti >= 7 && !S.scrDone2) ok = false;
    if (!ok) { try { history.replaceState({ ct: S.scr }, '', location.href); } catch (e2) { /* ignore */ } return; }
    go(to, true);
  });
  try { history.replaceState({ ct: S.scr }, '', location.href); } catch (e) { /* ignore */ }
  ClassLock.require('ct', function (l) { LOCK = l; applyLock(); render(); });
})();
