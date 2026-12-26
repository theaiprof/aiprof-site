/* Small SVG charts for the class pages. Two series everywhere: first attempt (marigold), later attempts (green). MIT licence. */
var CH = (function(){
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var F = '#C77A12', L = '#0B815A', G = '#E6E1D5', I = '#5A6270';
  /* draw at the real width on a phone, so labels stay readable */
  function vw(){ return Math.max(270, Math.min(520, (window.innerWidth || 600) - 78)); }
  function med(a){ return q(a, .5); }
  function q(a, p){ a = a.slice().sort(function(x, y){ return x - y; }); if (!a.length) return null; var i = (a.length - 1) * p, l = Math.floor(i); return a[l] + (a[Math.ceil(i)] - a[l]) * (i - l); }
  function wrap(w, h, body, label){ return '<svg class="ch" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>'; }
  function legend(l){ return '<div class="lg">' + l.map(function(x){ return '<span><i style="background:' + x[1] + '"></i>' + esc(x[0]) + '</span>'; }).join('') + '</div>'; }
  function table(head, rows){ return '<details><summary>Show as table</summary><div class="tbl"><table><tr>' + head.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + rows.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div></details>'; }
  function yAxis(x0, x1, y){ return [0, 25, 50, 75, 100].map(function(v){ return '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + G + '"/><text x="' + (x0 - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + (v === 100 ? '%' : '') + '</text>'; }).join(''); }
  function dot(x, y, c, tip, r){ return '<g class="hit" tabindex="0" data-tip="' + esc(tip) + '"><circle cx="' + x + '" cy="' + y + '" r="14" fill="transparent"/><circle cx="' + x + '" cy="' + y + '" r="' + (r || 5) + '" fill="' + c + '" stroke="#fff" stroke-width="2"/></g>'; }
  /* by attempt: middle score with the middle half of the class. steps = [{n, vals}] ; own = optional [{n, v}] */
  function curve(steps, own){
    var W = vw(), H = 240, x0 = 42, x1 = W - 15, y = function(v){ return 200 - v * 1.8; }, all = steps.map(function(s){ return s.n; }).concat((own || []).map(function(s){ return s.n; })), N = Math.max.apply(null, [2].concat(all));
    var x = function(n){ return x0 + 30 + (n - 1) * (x1 - x0 - 60) / (N - 1); }, b = yAxis(x0, x1, y), st = steps.filter(function(s){ return s.vals.length; }), band = st.filter(function(s){ return s.vals.length >= 5; });
    if (band.length > 1) b += '<polygon fill="' + (own ? '#D9D6CD' : L) + '" opacity="' + (own ? .55 : .16) + '" points="' + band.map(function(s){ return x(s.n) + ',' + y(q(s.vals, .75)); }).concat(band.slice().reverse().map(function(s){ return x(s.n) + ',' + y(q(s.vals, .25)); })).join(' ') + '"/>';
    var c = own ? I : L;
    function below(s){ var z = st.filter(function(t){ return t.n === s.n; })[0]; return z && med(z.vals) > s.v && s.v > 14; }
    b += '<polyline fill="none" stroke="' + c + '" stroke-width="2" points="' + st.map(function(s){ return x(s.n) + ',' + y(med(s.vals)); }).join(' ') + '"/>';
    st.forEach(function(s){ var m = Math.round(med(s.vals)); b += dot(x(s.n), y(m), own ? I : s.n === 1 ? F : L, (s.n === 1 ? 'First attempt' : 'Attempt ' + s.n) + '\nClass middle ' + m + '%\nMiddle half ' + Math.round(q(s.vals, .25)) + ' to ' + Math.round(q(s.vals, .75)) + '%\n' + s.vals.length + ' students'); });
    if (own) { b += '<polyline fill="none" stroke="' + L + '" stroke-width="2.5" points="' + own.map(function(s){ return x(s.n) + ',' + y(s.v); }).join(' ') + '"/>'; own.forEach(function(s){ b += dot(x(s.n), y(s.v), s.n === 1 ? F : L, (s.n === 1 ? 'First attempt: ' : 'Attempt ' + s.n + ': ') + Math.round(s.v) + '%', 6) + '<text class="v" text-anchor="middle" x="' + x(s.n) + '" y="' + (y(s.v) + (below(s) ? 21 : -11)) + '">' + Math.round(s.v) + '</text>'; }); }
    for (var n = 1; n <= N; n++) b += '<text text-anchor="middle" x="' + x(n) + '" y="222">' + (n === 1 ? 'First' : W < 420 ? n : 'Attempt ' + n) + '</text>';
    return wrap(W, H, b, 'Learning curve by attempt') + table(own ? ['Attempt', 'Score', 'Class middle'] : ['Attempt', 'Students', 'Class middle', 'Middle half'], own ? own.map(function(s){ var c2 = st.filter(function(z){ return z.n === s.n; })[0]; return [s.n, Math.round(s.v) + '%', c2 ? Math.round(med(c2.vals)) + '%' : '']; }) : st.map(function(s){ return [s.n, s.vals.length, Math.round(med(s.vals)) + '%', Math.round(q(s.vals, .25)) + ' to ' + Math.round(q(s.vals, .75)) + '%']; }));
  }
  /* first against latest: above the line means a gain */
  function gain(pts){
    var W = vw(), H = 320, k = (W - 70) / 100, x = function(v){ return 48 + v * k; }, y = function(v){ return 270 - v * 2.5; }, b = yAxis(48, x(100), y);
    b += '<line x1="' + x(0) + '" y1="' + y(0) + '" x2="' + x(100) + '" y2="' + y(100) + '" stroke="' + I + '" stroke-dasharray="4 4"/><text x="' + x(97) + '" y="' + (y(97) + 24) + '" text-anchor="end">no change</text>';
    pts.forEach(function(p){ b += dot(x(p.a), y(p.b), p.b >= p.a ? L : F, p.k + '\nFirst ' + Math.round(p.a) + '%, latest ' + Math.round(p.b) + '%'); });
    [0, 25, 50, 75, 100].forEach(function(v){ b += '<text text-anchor="middle" x="' + x(v) + '" y="289">' + v + '</text>'; });
    b += '<text text-anchor="middle" x="' + x(50) + '" y="311">First attempt, %</text>';
    return legend([['Latest is higher', L], ['Latest is lower', F]]) + wrap(W, H, b, 'First attempt against latest attempt') + table(['Student', 'First', 'Latest', 'Change'], pts.map(function(p){ return [p.k, Math.round(p.a) + '%', Math.round(p.b) + '%', Math.round(p.b - p.a)]; }));
  }
  /* rows = [{k, a, b, n}] : first and latest per concept */
  function skills(rows){
    var W = vw(), k = (W - 70) / 100, rh = 46, H = rows.length * rh + 24, b = '', X = function(v){ return 10 + v * k; };
    [0, 25, 50, 75, 100].forEach(function(v){ b += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="4" y2="' + (H - 20) + '" stroke="' + G + '"/><text text-anchor="middle" x="' + X(v) + '" y="' + (H - 4) + '">' + v + (v === 100 ? '%' : '') + '</text>'; });
    rows.forEach(function(r, i){ var y = i * rh + 14; b += '<text class="v" x="10" y="' + y + '" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(r.k) + '</text>';
      [[r.a, F, 'First'], [r.b, L, 'Latest']].forEach(function(s, j){ if (s[0] == null) return; var w = Math.max(3, s[0] * k); b += '<g class="hit" tabindex="0" data-tip="' + esc(r.k + '\n' + s[2] + ' ' + Math.round(s[0]) + '%') + '"><rect x="10" y="' + (y + 5 + j * 12) + '" width="' + w + '" height="10" rx="3" fill="' + s[1] + '"/></g><text x="' + (w + 16) + '" y="' + (y + 14 + j * 12) + '" style="font-size:11px;paint-order:stroke;stroke:#fff;stroke-width:3px">' + Math.round(s[0]) + '</text>'; }); });
    return legend([['First attempt', F], ['Latest later attempt', L]]) + wrap(W, H, b, 'Score by idea, first and latest') + table(['Idea', 'First', 'Latest'], rows.map(function(r){ return [r.k, r.a == null ? '' : Math.round(r.a) + '%', r.b == null ? '' : Math.round(r.b) + '%']; }));
  }
  function bars(rows, label, unit){
    var W = vw(), H = 200, m = Math.max.apply(null, [1].concat(rows.map(function(r){ return r.v; }))), bw = (W - 40) / rows.length, b = '<line x1="30" x2="' + (W - 10) + '" y1="160" y2="160" stroke="' + I + '"/>', every = Math.ceil(rows.length / (W < 420 ? 5 : 10));
    rows.forEach(function(r, i){ var h = r.v / m * 130, x = 30 + i * bw; b += '<g class="hit" tabindex="0" data-tip="' + esc(r.k + '\n' + r.v + ' ' + unit) + '"><rect x="' + x + '" y="20" width="' + bw + '" height="140" fill="transparent"/>' + (r.v ? '<rect x="' + (x + 1) + '" y="' + (160 - h) + '" width="' + Math.max(2, Math.min(44, bw - 2)) + '" height="' + h + '" rx="3" fill="' + L + '"/>' : '') + '</g>'; if (i % every === 0) b += '<text x="' + (x + 1) + '" y="178">' + esc(r.s || r.k) + '</text>'; if (r.v === m) b += '<text class="v" x="' + (x + 2) + '" y="' + (154 - h) + '">' + r.v + '</text>'; });
    return wrap(W, H, b, label) + table(['', unit], rows.map(function(r){ return [r.k, r.v]; }));
  }
  return {esc:esc, med:med, q:q, curve:curve, gain:gain, skills:skills, bars:bars, legend:legend, F:F, L:L};
})();
