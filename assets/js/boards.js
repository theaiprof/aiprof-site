/* On the Board: the interactive part of each theory board. One mechanic per board, chosen by data.action.
   Keeps nothing and sends nothing: a reload clears the board. Content comes from reality/boards/*.json through tools/build_pulse.py. */
(function () {
  var root = document.getElementById('bd-play'), src = document.getElementById('bd-data');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var btn = function (k, label, on, cls, aria) { return '<button type="button" class="' + (cls || 'bd-b') + '" data-k="' + k + '"' + (on == null ? '' : ' aria-pressed="' + !!on + '"') + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + label + '</button>'; };
  var say = function (t) { return '<p class="bd-say" aria-live="polite">' + esc(t) + '</p>'; };
  var B = {};

  B.strike = function (d) {
    return { s: d.parts.map(function () { return false; }),
      tap: function (k) { this.s[k] = !this.s[k]; },
      draw: function () {
        var s = this.s, left = function (t) { return d.parts.some(function (p, i) { return p[1] === t && !s[i]; }); };
        var n = left('number'), y = left('date'), r = left('route'), v = left('vague'), msg;
        if (!s.some(Boolean)) msg = 'Start with the phrase you could never prove right or wrong.';
        else if (!n) msg = 'With no number, nobody can say whether Motherson got there.';
        else if (!y) msg = 'With no deadline, the goal can never be missed.';
        else if (v) msg = 'One phrase left is still hard to check. How much technology is enough?';
        else if (!r) msg = 'A testable goal, but no route. What should managers do on Monday?';
        else msg = 'That can be tested in 2030. Now write the sentence that would light the last lamp.';
        var lamp = function (t, on, why) { return '<li class="' + (on ? 'on' : '') + '"><span aria-hidden="true"></span><b>' + t + '</b><small>' + (on ? 'present' : why) + '</small></li>'; };
        return '<div class="bd-l"><p class="bd-h">' + esc(d.lead) + '</p><p class="bd-sent">' + d.parts.map(function (p, i) { return btn(i, esc(p[0]), s[i], 'bd-w'); }).join(' ') + '</p><p class="bd-tip">Tap a phrase to strike it out. Tap again to bring it back.</p></div>' +
          '<div class="bd-r"><p class="bd-h">What is left on the board</p><ul class="bd-lamps">' + lamp('A number', n, 'struck out') + lamp('A deadline', y, 'struck out') + lamp('A route', r, 'struck out') + lamp('A reason', false, 'not in the report') + '</ul>' + say(msg) + '</div>';
      } };
  };

  B.place = function (d) {
    var L = ['Corporate', 'Business', 'Functional'], Q = ['Which businesses should we be in?', 'How do we compete in this one?', 'How do we carry it out?'];
    return { at: d.items.map(function () { return -1; }), cur: 0, msg: 'The first decision is picked up. Tap the level where it belongs.',
      tap: function (k) {
        if (k[0] === 'i') { this.cur = +k.slice(1); this.at[this.cur] = -1; this.msg = 'Tap the level where it belongs.'; return; }
        var i = this.cur, lv = +k.slice(1); if (i < 0) { this.msg = 'Pick a decision first.'; return; }
        var it = d.items[i];
        if (it.level !== lv) { this.msg = 'Not there. Ask: "' + Q[it.level] + '"'; return; }
        this.at[i] = lv; var nx = this.at.indexOf(-1); this.cur = nx;
        this.msg = it.why + (nx < 0 ? ' All five placed. Three sit at the top: what does that say about what makes the news?' : '');
      },
      draw: function () {
        var t = this;
        return '<div class="bd-l"><div class="bd-pyr">' + L.map(function (n, lv) {
          return btn('l' + lv, '<b>' + n + '</b><small>' + Q[lv] + '</small>' + d.items.map(function (it, i) { return t.at[i] === lv ? '<em>' + esc(it.t) + '</em>' : ''; }).join(''), null, 'bd-lv lv' + lv);
        }).join('') + '</div></div><div class="bd-r"><p class="bd-h">Decisions in the news</p><div class="bd-items">' + d.items.map(function (it, i) {
          return t.at[i] < 0 ? btn('i' + i, esc(it.t), t.cur === i, 'bd-it') : '<p class="bd-done">' + esc(it.t) + '</p>'; }).join('') + '</div>' + say(t.msg) + '</div>';
      } };
  };

  B.gap = function () {
    var M = [['Sell more of today\u2019s cars', 'Market penetration', '#F3C67F'], ['New SUVs and new fuels', 'Product development', '#E39B2D'], ['Win first-time buyers', 'Market development', '#C9DDD3'], ['Export more cars', 'Growth, but is it this share?', '#7FA897']];
    var NOW = 39.26, Y = function (v) { return +(30 + (56 - v) * 10.6).toFixed(1); };
    return { a: [0, 0, 0, 0], end: NOW, goal: 50, trap: false,
      sum: function () { return this.a.reduce(function (x, y) { return x + y; }, 0); },
      tap: function (k) {
        this.trap = false;
        if (k[0] === 'f') { this.end = k === 'f0' ? NOW : NOW - 10; if (this.sum() > this.goal - this.end) this.a = [0, 0, 0, 0]; return; }
        if (k[0] === 'g') { this.goal = +k.slice(1); if (this.sum() > this.goal - this.end) this.a = [0, 0, 0, 0]; return; }
        var i = +k[1], v; if (i === 3) { this.trap = true; return; }
        v = Math.max(0, this.a[i] + (k[0] === 'p' ? 1 : -1));
        if (this.sum() - this.a[i] + v <= this.goal - this.end) this.a[i] = v;
      },
      draw: function () {
        var t = this, a = t.a, base = t.end, w = '', k = 0, gap = t.goal - t.end, left = gap - t.sum(), low = t.goal < 50, msg;
        a.forEach(function (v, i) { if (v) w += '<path d="M360 ' + Y(NOW) + 'L620 ' + Y(base) + 'V' + Y(base + v) + 'Z" fill="' + M[i][2] + '" stroke="#1E5A47" stroke-width="1.5"/>'; base += v; if (v > a[k]) k = i; });
        if (t.trap) msg = 'Exports raise sales, but the goal is a share of India\u2019s market. They close none of this gap.';
        else if (left < 1) msg = 'Filled on paper. What evidence backs your largest number: ' + M[k][0].toLowerCase() + '?' + (low ? ' And who would agree to the lower goal?' : '');
        else msg = left.toFixed(1) + ' points still unfilled.' + (low ? ' You closed ' + (50 - t.goal) + ' by moving the goal. When is that honest, and when is it giving up?' : '');
        return '<div class="bd-l"><svg viewBox="0 0 700 410" role="img" aria-label="Maruti Suzuki share: about 51% in FY20, 39.26% in FY26, goal ' + t.goal + '% in FY31. Forecast ' + t.end.toFixed(0) + '%. Gap ' + gap.toFixed(1) + ' points, ' + t.sum() + ' filled."><path d="M70 16V360H690" fill="none" stroke="#A9C6BA" stroke-width="1.5"/><path d="M360 ' + Y(NOW) + 'L620 ' + Y(t.goal) + 'V' + Y(t.end) + 'Z" fill="none" stroke="#F3C67F" stroke-width="2" stroke-dasharray="6 6"/>' + w +
          '<path d="M90 ' + Y(51) + 'L360 ' + Y(NOW) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M360 ' + Y(NOW) + 'L620 ' + Y(t.end) + '" stroke="#fff" stroke-width="2.5" stroke-dasharray="9 7"/><circle cx="90" cy="' + Y(51) + '" r="8" fill="#fff"/><circle cx="360" cy="' + Y(NOW) + '" r="9" fill="#fff"/><circle cx="620" cy="' + Y(t.goal) + '" r="9" fill="#1E5A47" stroke="#F3C67F" stroke-width="4"/><g class="bd-n"><text x="108" y="' + (Y(51) - 6) + '">about 51%</text><text x="250" y="' + (Y(NOW) + 38) + '">39.26%</text><text x="556" y="' + (Y(t.goal) - 22) + '" fill="#F3C67F">' + t.goal + '% goal</text><text x="' + (t.end < NOW ? 590 : 634) + '" y="' + (Y(t.end) + (t.end < NOW ? 32 : 8)) + '">' + (t.end < NOW ? 'about ' : '') + t.end.toFixed(0) + '%</text></g><g class="bd-t"><text x="66" y="388">FY20</text><text x="336" y="388">FY26</text><text x="596" y="388">FY31</text></g></svg>' +
          '<div class="bd-opt"><span>If nothing changes, the share</span>' + btn('f0', 'stays flat', t.end === NOW) + btn('f1', 'keeps falling', t.end !== NOW) + '</div><div class="bd-opt"><span>The goal</span>' + [50, 45, 40].map(function (x) { return btn('g' + x, x + '%', t.goal === x); }).join('') + '</div></div>' +
          '<div class="bd-r"><p class="bd-h">A gap of ' + gap.toFixed(1) + ' points. Share it out.</p>' + M.map(function (m, i) {
            return '<div class="bd-step"><i style="background:' + m[2] + '"></i><span>' + m[0] + '<small>' + m[1] + '</small></span>' + btn('m' + i, '\u2212', null, 'bd-pm', 'Fewer points: ' + m[0]) + '<b>' + a[i] + '</b>' + btn('p' + i, '+', null, 'bd-pm', 'More points: ' + m[0]) + '</div>'; }).join('') + say(msg) + '</div>';
      } };
  };

  B.balance = function (d) {
    var GONE = [97, 101, 104, 108, 111, 115, 118, 122, 126, 130];
    return { w: d.facts.map(function () { return 0; }),
      tap: function (k) { var i = +k[1], v = k[0] === 'r' ? -1 : 1; this.w[i] = this.w[i] === v ? 0 : v; },
      draw: function () {
        var w = this.w, r = w.filter(function (x) { return x < 0; }).length, t = w.filter(function (x) { return x > 0; }).length, o = w.length - r - t, dots = '', i, g;
        for (i = 0; i < 133; i++) { g = GONE.indexOf(i) >= 0; dots += '<circle cx="' + (12 + (i % 19) * 24.2) + '" cy="' + (13 + Math.floor(i / 19) * 24) + '" r="7.5" fill="' + (g ? 'none' : '#C9DDD3') + '" stroke="' + (g ? '#F3C67F' : '#C9DDD3') + '" stroke-width="2"/>'; }
        var msg = o ? o + (o === 1 ? ' fact' : ' facts') + ' left to weigh.' : 'You read it as a ' + (r > t ? 'retreat' : 'trim') + '. Which fact on the other side is hardest to explain?';
        return '<div class="bd-l"><p class="bd-h">Each dot is a city Instamart serves</p><svg viewBox="0 0 460 170" role="img" aria-label="133 dots for 133 cities, 10 of them hollow">' + dots + '</svg><p class="bd-tip">Hollow dots stand for the 10 or so reported exits. Their position means nothing: the cities are not named.</p>' +
          '<svg viewBox="0 0 460 210" role="img" aria-label="Balance: retreat ' + r + ', trim ' + t + '"><path d="M230 190L206 206H254ZM230 60V190" fill="#A9C6BA" stroke="#A9C6BA" stroke-width="4" stroke-linejoin="round"/><g transform="rotate(' + (t - r) * 3 + ' 230 60)"><path d="M60 60H400" stroke="#F3C67F" stroke-width="7" stroke-linecap="round"/><path d="M60 60L26 116H94ZM400 60L366 116H434Z" fill="none" stroke="#fff" stroke-width="2"/><path d="M20 116H100A40 22 0 0 1 20 116ZM360 116H440A40 22 0 0 1 360 116Z" fill="#fff"/><g class="bd-n" text-anchor="middle"><text x="60" y="164">Retreat ' + r + '</text><text x="400" y="164">Trim ' + t + '</text></g></g></svg></div>' +
          '<div class="bd-r"><p class="bd-h">Weigh each fact</p>' + d.facts.map(function (f, j) { return '<div class="bd-fact"><span>' + esc(f) + '</span>' + btn('r' + j, 'Retreat', w[j] < 0, 'bd-b', 'Retreat: ' + f) + btn('t' + j, 'Trim', w[j] > 0, 'bd-b', 'Trim: ' + f) + '</div>'; }).join('') + say(msg) + '</div>';
      } };
  };

  B.grid = function () {
    var C = [['Star', 'High growth, high share', 'A Star is normally funded, not sold. So either the box is wrong, or the grid is asking the wrong question.'], ['Question mark', 'High growth, low share', 'Then selling avoids a costly bet. But is \u20b916,660 crore the price of a weak business?'], ['Cash cow', 'Low growth, high share', 'Cows are usually kept and milked. What made cash today worth more than cash every season?'], ['Dog', 'Low growth, low share', 'Dogs are sold cheaply. \u20b916,660 crore is hard to square with that.']];
    return { c: -1, tap: function (k) { this.c = this.c === +k ? -1 : +k; },
      draw: function () {
        var s = this.c;
        return '<div class="bd-l"><p class="bd-h">Tap a box to place RCB</p><div class="bd-bcg">' + C.map(function (c, i) { return btn(i, '<b>' + c[0] + '</b>' + (s === i ? '<strong>RCB is here. On what number?</strong>' : '') + '<small>' + c[1] + '</small>', s === i, 'bd-cell'); }).join('') + '</div><p class="bd-tip">Up: faster market growth. Left: larger share against the biggest rival.</p></div>' +
          '<div class="bd-r"><p class="bd-h">The two numbers the grid needs</p><p class="bd-hole"><b>Market growth:</b> not in the announcement</p><p class="bd-hole"><b>Relative share:</b> not in the announcement. Share of what: fans, sponsors, league income?</p>' + say(s < 0 ? 'Try a box. If you cannot name the number behind it, say what you would need to find out.' : C[s][2]) + '</div>';
      } };
  };

  if (root && src) {
    var data = JSON.parse(src.textContent), b = B[data.action](data);
    var draw = function (k) { root.innerHTML = b.draw(); if (k != null) { var n = root.querySelector('[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true }); } };
    root.addEventListener('click', function (ev) { var t = ev.target.closest('[data-k]'); if (t) { b.tap(t.dataset.k); draw(t.dataset.k); } });
    draw();
  }
  var big = document.getElementById('bd-big'), pr = document.getElementById('bd-printb');
  if (big) big.addEventListener('click', function () { var on = document.body.classList.toggle('bd-big'); big.setAttribute('aria-pressed', on); });
  if (pr) pr.addEventListener('click', function () { document.body.classList.remove('bd-mine'); window.print(); });
  var mine = document.getElementById('bd-mineb'), note = document.getElementById('bd-note'), copy = document.getElementById('bd-copy');
  if (mine) mine.addEventListener('click', function () { copy.textContent = note.value; document.body.classList.add('bd-mine'); window.print(); });
  var fl = document.getElementById('bd-units');
  if (fl) fl.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    [].forEach.call(fl.children, function (x) { x.setAttribute('aria-pressed', x === t); });
    [].forEach.call(document.querySelectorAll('.bd-tile'), function (x) { x.hidden = !!t.dataset.u && x.dataset.u !== t.dataset.u; });
  });
})();
