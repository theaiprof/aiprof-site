/* The Stranger Test (SIM-011): gauge model, archetype labels, routing score and readout text.
   Shared by team.html (the team phone) and the Night Shift (solo.html). No dilemma text lives here:
   items are numbers only, with their keyed desk and gauge effects (design spec S05 5.8, S06 6.3 to 6.5).
   All figures are illustrative teaching judgement. Code: MIT. */
(function (root) {
  'use strict';
  var GAUGES = ['Cash', 'Farmer trust', 'Focus', 'Consumer trust'];
  // Tie order for largest rise and largest fall (S06 6.3): Farmer trust, Consumer trust, Cash, Focus.
  var TIE = [1, 3, 0, 2];
  // Classroom items D1 to D12: keyed desk, accepted alternative, Go effect, No-Go effect.
  // Effects are Cash / Farmer trust / Focus / Consumer trust. D11 and D12 are the 90-minute reserve items (S10 10.4).
  var KEYS = {
    D1: { desk: 'C', alt: null, go: [-15, -5, -20, 5], nogo: [0, 0, 0, 0] },
    D2: { desk: 'B', alt: null, go: [-6, 4, 3, 4], nogo: [-3, 0, 0, -2] },
    D3: { desk: 'B', alt: 'C', go: [15, -18, 0, 0], nogo: [0, 0, 0, 0] },
    D4: { desk: 'B', alt: 'C', go: [12, 0, -6, -4], nogo: [0, 0, 0, 0] },
    D5: { desk: 'C', alt: null, go: [-8, -3, 0, 10], nogo: [0, 0, 0, -12] },
    D6: { desk: 'F', alt: null, go: [1, 0, 0, 1], nogo: [0, 0, 0, 0] },
    D7: { desk: 'C', alt: null, go: [12, -10, -6, -8], nogo: [0, 0, 0, 0] },
    D8: { desk: 'B', alt: 'F', go: [8, -12, 2, 3], nogo: [0, 0, 0, 0] },
    D9: { desk: 'B', alt: 'C', go: [-5, 6, 4, 0], nogo: [0, 0, 0, 0] },
    D10: { desk: 'C', alt: null, go: [-12, -4, -8, 6], nogo: [0, 0, 0, 0] },
    D11: { desk: 'C', alt: null, go: [14, -6, -4, 0], nogo: [0, 0, 0, 0] },
    D12: { desk: 'F', alt: 'B', go: [3, 0, 1, -2], nogo: [0, 0, 0, 0] }
  };
  var DESK_NAME = { C: 'Corporate', B: 'Business', F: 'Functional' };
  var LABELS = {
    '0-1': 'Cash machine that pays its farmers late', '0-3': 'Cash machine trading on its brand', '0-2': 'Asset-renting conglomerate',
    '1-0': "Farmers' dairy, paying for loyalty in cash", '1-3': "Farmers' dairy with a brand at risk", '1-2': 'Farm-welfare group spreading wide',
    '3-0': 'Brand builder spending to earn trust', '3-1': 'Consumer brand that squeezes its suppliers', '3-2': 'Brand-led diversifier',
    '2-0': 'Focused dairy investing in its core', '2-1': 'Efficient dairy that automates the village', '2-3': 'Focused dairy, turned inward'
  };

  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]; }
  function effect(key, call) { return call === 'G' ? key.go : key.nogo; }
  function clamp(x) { return Math.max(0, Math.min(100, x)); }
  function gaugesFrom(changes) { return changes.map(function (c) { return clamp(50 + c); }); }

  // Largest rise and largest fall (or smallest rise if none fell), ties broken in TIE order.
  function riseIndex(v) {
    var best = TIE[0];
    TIE.forEach(function (g) { if (v[g] > v[best]) best = g; });
    return best;
  }
  function fallIndex(v, exclude) {
    var best = null;
    TIE.forEach(function (g) { if (g === exclude) return; if (best === null || v[g] < v[best]) best = g; });
    return best;
  }
  function archetype(changes) {
    var sum = changes.reduce(function (s, x) { return s + Math.abs(x); }, 0);
    if (sum < 12) return 'Stood still';
    if (changes.every(function (x) { return x <= 0; })) return 'Shrinking on every front';
    var r = riseIndex(changes), f = fallIndex(changes, r);
    return LABELS[r + '-' + f];
  }

  // Biggest gap: built minus intended, on gauges after clamping. Ties in TIE order.
  function biggestGap(built, intended, who) {
    var gaps = built.map(function (b, i) { return b - intended[i]; });
    var best = TIE[0];
    TIE.forEach(function (g) { if (Math.abs(gaps[g]) > Math.abs(gaps[best])) best = g; });
    if (gaps.every(function (x) { return Math.abs(x) < 5; })) return { text: (who || 'Your managers') + ' built the company you intended.', gauge: null, gap: 0, gaps: gaps };
    var n = gaps[best];
    return { text: 'The biggest gap is ' + GAUGES[best] + ': ' + Math.abs(n) + ' points ' + (n < 0 ? 'below' : 'above') + ' what you intended.', gauge: best, gap: n, gaps: gaps };
  }

  var RANK = ['first', 'second', 'third', 'fourth'];
  // Claim line (S06 6.4). first: 'F' Farmers, 'C' Consumers, 'O' Owners and cash, 'N' does not say.
  // Ties (not defined in S06) follow the Night Shift rule (s14 6.6): a gauge tied for highest or lowest counts as such, "tied with [gauge]".
  function claimLine(first, builtGauges, builtChanges, intendedChanges, opts) {
    opts = opts || {};
    var whoBuilt = opts.whoBuilt || 'your managers';
    var shortBuilt = opts.shortBuilt || "Your managers' company";
    if (first === 'N' || !first) {
      var r = riseIndex(builtChanges);
      return 'Your card names no one first. ' + shortBuilt + ' gained most in ' + GAUGES[r] + '. That became your priority without anyone choosing it.';
    }
    var map = { F: 1, C: 3, O: 0 }, who = { F: 'Farmers', C: 'Consumers', O: 'Owners and cash' };
    var g = map[first], val = builtGauges[g];
    var max = Math.max.apply(null, builtGauges), min = Math.min.apply(null, builtGauges);
    function ties(target) {
      var t = [];
      TIE.forEach(function (i) { if (i !== g && builtGauges[i] === target) t.push(GAUGES[i]); });
      return t.length ? ', tied with ' + t.join(' and ') : '';
    }
    var line;
    if (val === min && max !== min) {
      line = 'Your card puts ' + who[first] + ' first. In the company ' + whoBuilt + ' built, ' + GAUGES[g] + ' is ' + val + ', its lowest gauge' + ties(min) + '.';
    } else if (val === max) {
      line = 'Your card puts ' + who[first] + ' first, and ' + GAUGES[g] + ' is the built company’s strongest gauge at ' + val + ties(max) + '.';
    } else {
      var higher = builtGauges.filter(function (x) { return x > val; }).length;
      line = 'Your card puts ' + who[first] + ' first. ' + GAUGES[g] + ' ended at ' + val + ', ' + RANK[higher] + ' of four.';
    }
    if (riseIndex(intendedChanges) !== g) {
      line += ' Even the company you intended does not lead on ' + GAUGES[g] + '. Refusing harm protects it; only a yes builds it.';
    }
    return line;
  }

  // Routing score for one manager entry (S06 6.5, S07 7.2).
  // entry: {desk:'C'|'B'|'F', handling:'slot'|'policy'|'us'|null}
  function routeItem(id, entry, keys) {
    var k = (keys || KEYS)[id];
    var pts = (entry.desk === k.desk || entry.desk === k.alt) ? 1 : 0;
    var pen = 0, why = null;
    if (k.desk === 'C' && !(entry.desk === 'C' && (entry.handling === 'slot' || entry.handling === 'policy'))) { pen = -2; why = 'Decided below the board: minus 2'; }
    else if (entry.desk === 'C' && entry.handling === 'slot' && k.desk !== 'C' && k.alt !== 'C') { pen = -1; why = 'Board time wasted: minus 1'; }
    return { desk: pts, penalty: pen, why: why, total: pts + pen, key: k.desk, alt: k.alt };
  }

  function list(ids) {
    if (ids.length <= 1) return ids.join('');
    return ids.slice(0, -1).join(', ') + ' and ' + ids[ids.length - 1];
  }
  var LINE_NAME = { V: 'Your vision line', M1: 'M1', M2: 'M2', M3: 'M3', M4: 'M4', M5: 'M5' };

  // Author readout (S06 T-6). ids: items this round. a: {first, sealed:{}, mcall:{}, slot:{}, line:{}}
  // prev: {built:[4], intended:[4]} cumulative changes from Round 1, or null.
  function authorReadout(round, ids, a, prev) {
    var n = ids.length, fid = 0, go = 0, nogo = 0, silent = [], worked = [], misled = [], slots = [];
    var built = prev ? prev.built.slice() : [0, 0, 0, 0], intended = prev ? prev.intended.slice() : [0, 0, 0, 0];
    ids.forEach(function (id) {
      var k = KEYS[id], s = a.sealed[id], m = a.mcall[id], ln = a.line[id], match = s === m;
      if (s === 'G') go++; else nogo++;
      if (match) fid++;
      if (ln === 'S') silent.push(id);
      else if (match) worked.push(ln + ' settled ' + id + ' your way.');
      else misled.push(ln + ' was cited on ' + id + ', and your managers went the other way.');
      if (a.slot[id]) slots.push(id);
      intended = add(intended, effect(k, s));
      built = add(built, effect(k, a.slot[id] ? s : m));
    });
    var isVoid = round === 1 ? (go < 2 || nogo < 2) : (go < 1 || nogo < 1);
    var bg = gaugesFrom(built), ig = gaugesFrom(intended);
    var out = {
      fidelity: fid, of: n, isVoid: isVoid, coverage: n - silent.length, silent: silent, worked: worked, misled: misled,
      builtChanges: built, intendedChanges: intended, built: bg, intended: ig,
      builtLabel: archetype(built), intendedLabel: archetype(intended),
      gap: biggestGap(bg, ig), claim: claimLine(a.first, bg, built, intended),
      board: slots.length ? 'Your board decided ' + list(slots) + (slots.length === 1 ? ' through a Board Slot.' : ' through Board Slots.') : 'No item went to a Board Slot. Your managers decided everything.'
    };
    if (round === 2 && ids.indexOf('D10') >= 0) {
      var l = a.line.D10, mt = a.sealed.D10 === a.mcall.D10;
      out.vision = l === 'V' ? (mt ? 'Your vision line decided D10, and your managers matched you.' : 'Your vision line was cited on D10, and your managers went the other way.')
        : l === 'S' ? 'Your card was silent on D10.' : 'Your managers decided D10 from line ' + l + ', not the vision.';
    }
    return out;
  }

  root.ST = {
    GAUGES: GAUGES, KEYS: KEYS, DESK_NAME: DESK_NAME, TIE: TIE,
    add: add, effect: effect, gaugesFrom: gaugesFrom, archetype: archetype, riseIndex: riseIndex,
    biggestGap: biggestGap, claimLine: claimLine, routeItem: routeItem, authorReadout: authorReadout, list: list
  };
})(typeof window !== 'undefined' ? window : globalThis);
