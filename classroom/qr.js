/* A small QR code maker for class links (byte mode, low error correction, versions 1 to 5, up to 106 characters). MIT licence. */
var QR = (function(){
  var DATA = [0, 19, 34, 55, 80, 108], ECC = [0, 7, 10, 15, 20, 26], EXP = [], LOG = [], x = 1, i;
  for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  function mul(a, b){ return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function ecc(d, n){ var g = [1], r = d.concat(Array(n).fill(0)), i, j; for (i = 0; i < n; i++) { var h = Array(g.length + 1).fill(0); g.forEach(function(c, j){ h[j] ^= c; h[j + 1] ^= mul(c, EXP[i]); }); g = h; } for (i = 0; i < d.length; i++) { var f = r[i]; if (f) for (j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], f); } return r.slice(d.length); }
  function make(text){
    var b = [].slice.call(new TextEncoder().encode(text)), v = 1; while (v < 6 && b.length > DATA[v] - 2) v++; if (v > 5) return null;
    var bits = [], put = function(n, l){ for (var k = l - 1; k >= 0; k--) bits.push(n >> k & 1); }; put(4, 4); put(b.length, 8); b.forEach(function(c){ put(c, 8); }); put(0, Math.min(4, DATA[v] * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var d = []; for (var i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (var p = 0; d.length < DATA[v]; p++) d.push(p % 2 ? 17 : 236);
    var all = d.concat(ecc(d, ECC[v])), N = 17 + 4 * v, best = null, low = 1e9;
    for (var mask = 0; mask < 8; mask++) { var m = build(all, v, N, mask), s = score(m, N); if (s < low) { low = s; best = m; } }
    return best;
  }
  function build(all, v, N, mask){
    var m = [], r, c, k; for (r = 0; r < N; r++) m.push(Array(N).fill(null));
    function finder(a, b){ for (var y = -1; y < 8; y++) for (var z = -1; z < 8; z++) if (m[a + y] && m[a + y][b + z] !== undefined) m[a + y][b + z] = y >= 0 && y < 7 && z >= 0 && z < 7 && (y % 6 === 0 || z % 6 === 0 || (y > 1 && y < 5 && z > 1 && z < 5)) ? 1 : 0; }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (k = 8; k < N - 8; k++) m[6][k] = m[k][6] = k % 2 ? 0 : 1;
    if (v > 1) for (r = -2; r < 3; r++) for (c = -2; c < 3; c++) m[N - 7 + r][N - 7 + c] = Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1;
    var f = 8 | mask, e = f << 10; for (k = 14; k > 9; k--) if (e >> k & 1) e ^= 1335 << (k - 10); f = (f << 10 | e) ^ 21522;
    for (k = 0; k < 15; k++) { var t = f >> k & 1; if (k < 6) m[k][8] = t; else if (k < 8) m[k + 1][8] = t; else m[N - 15 + k][8] = t; if (k < 8) m[8][N - 1 - k] = t; else if (k < 9) m[8][7] = t; else m[8][14 - k] = t; } m[N - 8][8] = 1;
    var i = 0, up = true; for (c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (k = 0; k < N; k++) { r = up ? N - 1 - k : k; for (var z = 0; z < 2; z++) if (m[r][c - z] === null) { var q = i < all.length * 8 ? all[i >> 3] >> (7 - i % 8) & 1 : 0; i++; m[r][c - z] = q ^ (flip(mask, r, c - z) ? 1 : 0); } } up = !up; }
    return m;
  }
  function flip(n, r, c){ return [(r + c) % 2, r % 2, c % 3, (r + c) % 3, (Math.floor(r / 2) + Math.floor(c / 3)) % 2, r * c % 2 + r * c % 3, (r * c % 2 + r * c % 3) % 2, ((r + c) % 2 + r * c % 3) % 2][n] === 0; }
  function score(m, N){
    var s = 0, dark = 0, r, c, t; for (t = 0; t < 2; t++) for (r = 0; r < N; r++) { var run = 0, last = -1, line = ''; for (c = 0; c < N; c++) { var v = t ? m[c][r] : m[r][c]; line += v; if (v === last) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { run = 1; last = v; } if (!t) dark += v; } s += 40 * (line.split('10111010000').length + line.split('00001011101').length - 2); }
    for (r = 0; r < N - 1; r++) for (c = 0; c < N - 1; c++) if (m[r][c] === m[r][c + 1] && m[r][c] === m[r + 1][c] && m[r][c] === m[r + 1][c + 1]) s += 3;
    return s + 10 * Math.floor(Math.abs(dark / N / N * 100 - 50) / 5);
  }
  function svg(text, label){ var m = make(text); if (!m) return ''; var N = m.length, d = ''; m.forEach(function(row, r){ row.forEach(function(v, c){ if (v) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z'; }); }); return '<svg viewBox="0 0 ' + (N + 8) + ' ' + (N + 8) + '" role="img" aria-label="' + label + '" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + (N + 8) + 'v' + (N + 8) + 'H0z"/><path fill="#17202A" d="' + d + '"/></svg>'; }
  return {svg:svg, make:make};
})();
