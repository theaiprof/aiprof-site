/* SIM-018 Kaun Lega? Solo mode "Shadow": rules (S14 14.3 to 14.7). Seeded dealing, scoring, tallies and the
   carry code. Pure functions; the page keeps state in localStorage "shadow.v1" on the phone only. MIT licence. */
(function (G) {
  'use strict';
  var S = {};
  S.STAGES = ['PR', 'IS', 'EA', 'PD', 'PP'];
  S.STAGE_NAMES = { PR: 'Problem recognition', IS: 'Information search', EA: 'Evaluation of alternatives', PD: 'Purchase decision', PP: 'Post-purchase' };
  S.STAGE_HINTS = {
    PR: 'something changes and a gap opens between how things are and how they should be',
    IS: 'the buyer asks, reads, watches or remembers',
    EA: 'the buyer compares options on criteria',
    PD: 'the buyer chooses, or someone or something changes the choice at the last moment',
    PP: 'after buying: satisfaction, doubt, use, telling others'
  };
  S.FACTORS = ['Cu', 'So', 'Pe', 'Ps'];
  S.FACTOR_NAMES = { Cu: 'Cultural', So: 'Social', Pe: 'Personal', Ps: 'Psychological' };
  S.FACTOR_MEANINGS = {
    Cu: 'festivals, customs, region, values learned growing up',
    So: 'family, friends, groups, people they look up to',
    Pe: 'age, life stage, job, money, lifestyle',
    Ps: 'motivation, perception, learning from experience, beliefs and attitudes'
  };
  S.CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  S.ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

  S.fnv1a = function (str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  };
  S.mulberry32 = function (a) {
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  S.seed = function (code, n) { return (S.fnv1a(code) + 7919 * n) % 4294967296; };
  S.shuffle = function (arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  S.newCode = function (rand) {
    rand = rand || Math.random; var s = 'SH-';
    for (var i = 0; i < 4; i++) s += S.CODE_CHARS.charAt(Math.floor(rand() * S.CODE_CHARS.length));
    return s;
  };

  // Journey order for the cycle that holds play n (n from 1).
  S.cycleOrder = function (code, ids, c) {
    var first = 6 * c + 1;
    var order = S.shuffle(ids, S.mulberry32(S.seed(code, first)));
    if (c > 0) {
      var prev = S.cycleOrder(code, ids, c - 1);
      if (order[0] === prev[prev.length - 1]) { var t = order[0]; order[0] = order[1]; order[1] = t; }
    }
    return order;
  };
  S.journeysFor = function (code, ids, n) {
    var c = Math.floor((n - 1) / 6), k = (n - 1) % 6, order = S.cycleOrder(code, ids, c);
    return [order[2 * k], order[2 * k + 1]];
  };
  // Option orders for play n: per journey, forecast, said vs did, same segment, in that order of PRNG calls.
  S.dealPlay = function (code, bank, n) {
    var ids = bank.map(function (j) { return j.id; });
    var pick = S.journeysFor(code, ids, n), rnd = S.mulberry32(S.seed(code, n));
    return pick.map(function (id) {
      var j = bank.filter(function (x) { return x.id === id; })[0];
      var perm = function (len) { var a = []; for (var i = 0; i < len; i++) a.push(i); return S.shuffle(a, rnd); };
      return { id: id, forecast: perm(j.forecast.options.length), said: perm(j.said.options.length), same: perm(j.same.options.length) };
    });
  };

  S.factorPresent = function (j, f) { return j.moments.some(function (m) { return m.factor === f; }); };
  // answers: {stages:[6 keys], forecast: optionIndex, influence:{Cu: 1..6 or 0 for "Not in this story"}, said, same}
  S.scoreJourney = function (j, a) {
    var r = { stageRight: 0, stageMarks: [], forecastRight: 0, influenceRight: 0, influenceMarks: {}, saidRight: 0, segRight: 0 };
    j.moments.forEach(function (m, i) { var ok = a.stages[i] === m.stage; r.stageMarks.push(ok); if (ok) r.stageRight++; });
    if (a.forecast === j.forecast.key) r.forecastRight = 1;
    S.FACTORS.forEach(function (f) {
      var t = a.influence[f], ok;
      if (t === 0) ok = !S.factorPresent(j, f);
      else ok = !!(t >= 1 && t <= 6 && j.moments[t - 1].factor === f);
      r.influenceMarks[f] = ok; if (ok) r.influenceRight++;
    });
    if (a.said === j.said.key) r.saidRight = 1;
    if (a.same === j.same.key) r.segRight = 1;
    r.score = 2 * r.stageRight + 3 * r.forecastRight + r.influenceRight + 3 * r.saidRight + 3 * r.segRight;
    return r;
  };
  S.JOURNEY_MAX = 25;

  // Labels for the finished track: loops and skips.
  S.trackNotes = function (j) {
    var idx = j.moments.map(function (m) { return S.STAGES.indexOf(m.stage); });
    return idx.map(function (s, i) {
      if (i === 0) return s === 0 ? '' : 'starts at ' + S.STAGE_NAMES[S.STAGES[s]].toLowerCase() + ': no problem felt first, a habit';
      var p = idx[i - 1];
      if (s < p) return 'back to ' + S.STAGE_NAMES[S.STAGES[s]].toLowerCase();
      if (s > p + 1) {
        var miss = []; for (var k = p + 1; k < s; k++) miss.push(S.STAGE_NAMES[S.STAGES[k]].toLowerCase());
        return 'no ' + miss.join(', no ') + (miss.indexOf('information search') >= 0 ? ': habit or custom' : '');
      }
      if (s === p && s !== 4) return 'stays at ' + S.STAGE_NAMES[S.STAGES[s]].toLowerCase();
      return '';
    });
  };

  S.emptyState = function (code) {
    var st = { code: code, plays: [], cycle: 0, cyclePos: 0, stageTally: {}, factorTally: {}, carry: null, countFrom: 0 };
    S.STAGES.forEach(function (k) { st.stageTally[k] = [0, 0]; });
    S.FACTORS.forEach(function (k) { st.factorTally[k] = [0, 0]; });
    return st;
  };
  // Add one finished play (two journey results) to the state.
  S.addPlay = function (st, bank, n, deal, results, date) {
    var p = { n: n, date: date, journeys: deal.map(function (d) { return d.id; }), score: 0, stageRight: 0, forecastRight: 0, influenceRight: 0, saidRight: 0, segRight: 0 };
    results.forEach(function (r, i) {
      var j = bank.filter(function (x) { return x.id === deal[i].id; })[0];
      p.score += r.score; p.stageRight += r.stageRight; p.forecastRight += r.forecastRight; p.influenceRight += r.influenceRight;
      p.saidRight += r.saidRight; p.segRight += r.segRight;
      j.moments.forEach(function (m, k) { st.stageTally[m.stage][1]++; if (r.stageMarks[k]) st.stageTally[m.stage][0]++; });
      S.FACTORS.forEach(function (f) { st.factorTally[f][1]++; if (r.influenceMarks[f]) st.factorTally[f][0]++; });
    });
    st.plays.push(p);
    st.cycle = Math.floor(n / 6); st.cyclePos = n % 6;
    return p;
  };
  S.totals = function (st) {
    var t = st.carry ? { plays: st.carry.plays, stageRight: st.carry.stageRight, forecastRight: st.carry.forecastRight, influenceRight: st.carry.influenceRight, saidRight: st.carry.saidRight, segRight: st.carry.segRight }
      : { plays: 0, stageRight: 0, forecastRight: 0, influenceRight: 0, saidRight: 0, segRight: 0 };
    st.plays.slice(st.countFrom || 0).forEach(function (p) {
      t.plays++; t.stageRight += p.stageRight; t.forecastRight += p.forecastRight; t.influenceRight += p.influenceRight;
      t.saidRight += p.saidRight; t.segRight += p.segRight;
    });
    return t;
  };
  S.weakest = function (st) {
    var best = null;
    S.STAGES.forEach(function (k) {
      var r = st.stageTally[k][0], y = st.stageTally[k][1];
      if (y < 4) return;
      var share = r / y;
      if (!best || share < best.share) best = { stage: k, right: r, seen: y, share: share };
    });
    if (!best || best.share >= 0.7) return null;
    return best;
  };

  // Carry code (S14 14.7): plays 7 | stageRight 10 | forecastRight 8 | influenceRight 10 | saidRight 8 | segRight 8 | 0000 | check 5.
  var FIELDS = [['plays', 7], ['stageRight', 10], ['forecastRight', 8], ['influenceRight', 10], ['saidRight', 8], ['segRight', 8]];
  S.carryEncode = function (t) {
    var bits = '';
    FIELDS.forEach(function (f) { var v = Math.min(t[f[0]] || 0, Math.pow(2, f[1]) - 1); var b = v.toString(2); while (b.length < f[1]) b = '0' + b; bits += b; });
    bits += '0000';
    var sum = 0;
    for (var i = 0; i < 11; i++) sum += (i + 1) * parseInt(bits.substr(5 * i, 5), 2);
    var c = (sum % 32).toString(2); while (c.length < 5) c = '0' + c;
    bits += c;
    var s = '';
    for (i = 0; i < 12; i++) s += S.ALPHA.charAt(parseInt(bits.substr(5 * i, 5), 2));
    return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
  };
  S.carryDecode = function (code) {
    var s = String(code || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    if (s.length !== 12) return { ok: false, err: 'That code did not check.' };
    var bits = '';
    for (var i = 0; i < 12; i++) {
      var k = S.ALPHA.indexOf(s.charAt(i)); if (k < 0) return { ok: false, err: 'That code did not check.' };
      var b = k.toString(2); while (b.length < 5) b = '0' + b; bits += b;
    }
    var sum = 0;
    for (i = 0; i < 11; i++) sum += (i + 1) * parseInt(bits.substr(5 * i, 5), 2);
    if (sum % 32 !== parseInt(bits.substr(55, 5), 2) || bits.substr(51, 4) !== '0000') return { ok: false, err: 'That code did not check.' };
    var t = {}, pos = 0;
    FIELDS.forEach(function (f) { t[f[0]] = parseInt(bits.substr(pos, f[1]), 2); pos += f[1]; });
    if (t.stageRight > t.plays * 12 || t.forecastRight > t.plays * 2 || t.influenceRight > t.plays * 8 || t.saidRight > t.plays * 2 || t.segRight > t.plays * 2)
      return { ok: false, err: 'That code did not check.' };
    return { ok: true, t: t };
  };

  G.SH = S;
})(typeof window !== 'undefined' ? window : globalThis);
