/* SIM-019 Shelf Life, solo mode Unboxed: dealing, label generator, keys and scoring (spec S14, 14.3 to 14.7).
   Needs ub-bank.js. No network, no server. MIT licence. */
(function (G) {
  'use strict';
  var ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var VERDICTS = [['KEEP', 'Keep: a good name'], ['HARD', 'Hard to say or spell'], ['DESC', 'Only describes the product'], ['CLOSE', 'Too close to an existing mark'],
    ['NARROW', 'Will not stretch to the planned lines'], ['UNF', 'Means something unfortunate in a market language']];
  var BTYPES = [['IND', 'Individual', 'Each product has its own name; the company stays in the background.'],
    ['FAM', 'Family or umbrella', 'One brand name (not the company\u2019s) across many products.'],
    ['SUB', 'Sub-brand', 'A parent brand name plus a new word for a new line.'],
    ['CORP', 'Corporate', 'The company\u2019s own name is the brand on everything.'],
    ['PL', 'Private label', 'A retailer\u2019s or marketplace\u2019s own brand, made by another firm.']];
  var CLASSES = [['CONV', 'Convenience'], ['SHOP', 'Shopping'], ['SPEC', 'Specialty'], ['UNS', 'Unsought'], ['IND', 'Industrial']];
  var IND = [['MAT', 'Materials and parts'], ['CAP', 'Capital item'], ['SUP', 'Supplies and services']];
  var NAMES = { CONV: 'Convenience', SHOP: 'Shopping', SPEC: 'Specialty', UNS: 'Unsought', MAT: 'Materials and parts', CAP: 'Capital item', SUP: 'Supplies and services',
    CORE: 'Core', ACT: 'Actual', AUG: 'Augmented', I: 'Introduction', G: 'Growth', M: 'Maturity', D: 'Decline',
    KEEP: 'Keep', HARD: 'Hard to say', DESC: 'Only describes', CLOSE: 'Too close', NARROW: 'Will not stretch', UNF: 'Unfortunate meaning',
    IND: 'Individual', FAM: 'Family or umbrella', SUB: 'Sub-brand', CORP: 'Corporate', PL: 'Private label' };
  var LABEL_NAMES = { M: 'maker', N: 'common name', Q: 'net quantity', D: 'date', P: 'MRP', C: 'consumer care', U: 'unit sale price', O: 'origin' };
  var STAGE_NAME = { I: 'Introduction', G: 'Growth', M: 'Maturity', D: 'Decline' };

  function fnv1a(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) { var a = arr.slice(); for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(r() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function newCode(rand) {
    var b = new Uint8Array(4), s = 'UB-';
    if (rand) for (var i = 0; i < 4; i++) b[i] = Math.floor(rand() * 256);
    else (G.crypto || require('crypto').webcrypto).getRandomValues(b);
    for (var j = 0; j < 4; j++) s += ALPHA.charAt(b[j] % ALPHA.length);
    return s;
  }
  function byId(id) { for (var i = 0; i < G.UB_BANK.length; i++) if (G.UB_BANK[i].id === id) return G.UB_BANK[i]; return null; }
  function group(g) { return G.UB_BANK.filter(function (p) { return p.id.charAt(0) === g; }); }

  // ------------------------------------------------------------------ label lines (14.4)
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function inr(n) { // Indian digit grouping
    var s = String(Math.round(n)), last = s.slice(-3), rest = s.slice(0, -3);
    return rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last : last;
  }
  function requiredIds(p) { var ids = ['M', 'N', 'Q', 'D', 'P', 'C']; if (p.usp) ids.push('U'); if (p.country) ids.push('O'); return ids; }
  var NVAR = { M: 1, N: 1, Q: 1, D: 2, P: 2, C: 2, U: 1, O: 1 };
  function careOf(p) {
    var ix = G.UB_BANK.indexOf(p) + 1;
    return { tel: '1800 000 ' + pad2(ix) + '00', email: 'care@' + p.brand.toLowerCase().replace(/\s+/g, '') + '.example' };
  }
  function lineText(p, id, variant) {
    var care = careOf(p), imported = !!p.country, maker = p.maker.replace(/ \(importer\)$/, '');
    var mk = /^Imported/.test(maker) ? '' : imported ? 'Imported and marketed by: ' : 'Manufactured by: ';
    var mrp = inr(p.mrp);
    var T = {
      M: [mk + maker + ', ' + p.address, mk + maker],
      N: ['Product: ' + p.common, 'Product: ' + p.brand],
      Q: ['Net quantity: ' + p.qty, 'Net quantity: ' + p.qtyBad],
      D: ['Month and year of manufacture: March 2026', 'Year of manufacture: 2026', 'Date of packing: March 2026'],
      P: ['MRP Rs ' + mrp + ' (incl. of all taxes)', 'Price Rs ' + mrp, 'MRP Rs ' + mrp + ' plus taxes'],
      C: ['Consumer care: Consumer Care Cell, ' + p.address + '. Tel ' + care.tel + '. Email ' + care.email, 'Consumer care: Tel ' + care.tel, 'For complaints, please contact your dealer'],
      U: ['Unit sale price: Rs ' + p.usp + ' per ' + p.uspUnit, 'Unit sale price: Rs ' + p.usp],
      O: ['Country of origin: ' + p.country, 'Country of origin: see our website']
    };
    return T[id][variant];
  }
  var REASON = {
    M: ['The full address of the maker, packer or importer must be declared, not only the name.'],
    N: ['The common or generic name of the product must be declared. A brand name is not a common name.'],
    Q: ['Net quantity must be in a standard unit (g, kg, ml, litre) or by number (1 N, 1 pair, 1 set). Capacity or power is not net quantity.'],
    D: ['The month is missing. Both month and year of manufacture are needed.', 'Since 1 April 2022 the label must give the month and year of manufacture, not of packing.'],
    P: ['The price must be declared as MRP, inclusive of all taxes.', 'MRP must include all taxes; \u2018plus taxes\u2019 is not allowed.'],
    C: ['Consumer care must give an office, an address, a telephone number and an email.', 'Consumer care must give an office, an address, a telephone number and an email.'],
    U: ['A unit sale price must say per what: per gram, per ml, per kg or per unit, so buyers can compare packs of different sizes.'],
    O: ['Imported goods must name the country of origin on the package.']
  };
  var EXTRA_OK = 'This line is allowed. It is not one of the six declarations, but nothing forbids it.';
  // Build the label in display order: M, N, X1, Q, D, P, C, U, O, X2. faults: {id: variant (1-based)}.
  function label(p, faults) {
    var order = ['M', 'N', 'X1', 'Q', 'D', 'P', 'C', 'U', 'O', 'X2'], out = [];
    order.forEach(function (id) {
      if (id === 'X1') { if (p.extra[0]) out.push({ id: 'X1', text: p.extra[0], faulty: false, extra: true }); return; }
      if (id === 'X2') { if (p.extra[1]) out.push({ id: 'X2', text: p.extra[1], faulty: false, extra: true }); return; }
      if (id === 'U' && !p.usp) return;
      if (id === 'O' && !p.country) return;
      var v = faults[id] || 0;
      out.push({ id: id, text: lineText(p, id, v), faulty: v > 0, reason: v > 0 ? REASON[id][v - 1] : null });
    });
    return out;
  }

  // ------------------------------------------------------------------ dealing (14.3)
  function deal(code, k) {
    var h = fnv1a(code), c = Math.floor(k / 6), j = k % 6;
    var rC = mulberry32((h + 1000003 * c) >>> 0);
    var piA = shuffle([1, 2, 3, 4, 5, 6], rC), piB = shuffle([1, 2, 3, 4, 5, 6], rC), piC = shuffle([1, 2, 3, 4, 5, 6], rC);
    var prods = ['A' + piA[j], 'B' + piB[j], 'C' + piC[j]];
    var rK = mulberry32((h + 7919 * (k + 1)) >>> 0);
    var desk = shuffle(prods, rK), boxes = [];
    desk.forEach(function (id) {
      var p = byId(id), box = { id: id };
      box.note = rK() < 0.5 ? 0 : 1;
      var non = p.actual.map(function (t) { return { text: t, key: 'ACT' }; }).concat(p.aug.map(function (t) { return { text: t, key: 'AUG' }; }));
      var pick = shuffle(non, rK).slice(0, 5).concat([{ text: p.core, key: 'CORE' }]);
      box.tray = shuffle(pick, rK);
      var r = rK(), nf = r < 0.2 ? 0 : r < 0.6 ? 1 : 2;
      var ids = shuffle(requiredIds(p), rK).slice(0, nf), faults = {};
      ids.forEach(function (id) { faults[id] = Math.floor(rK() * NVAR[id]) + 1; });
      box.faults = faults;
      box.moves = shuffle(['I', 'G', 'M', 'D'], rK);
      boxes.push(box);
    });
    return { code: code, k: k, products: prods, boxes: boxes };
  }

  // ------------------------------------------------------------------ keys (14.5)
  function noteClass(n) {
    if (n.aw == null) return n.key;
    if (n.aw < 40) return 'UNS';
    if (n.ins >= 35) return 'SPEC';
    if (n.cmp >= 2.5) return 'SHOP';
    return 'CONV';
  }
  function classRule(n) {
    if (n.aw == null) return null;
    var c = noteClass(n);
    if (c === 'UNS') return 'Only ' + n.aw + '% knew they wanted this kind of product before anyone told them: Unsought.';
    if (c === 'SPEC') return n.ins + '% asked for the brand by name and would wait: Specialty.';
    if (c === 'SHOP') return 'Buyers compared ' + n.cmp.toFixed(1) + ' shops: Shopping.';
    return 'Buyers knew what they wanted, compared about one shop and few asked for the brand: Convenience.';
  }
  function stageOf(p) {
    var g = p.sales[5] / p.sales[4] - 1, B = p.rivals[5];
    var st = B <= 3 && g > 0 ? 'I' : g >= 0.15 ? 'G' : g >= -0.05 ? 'M' : 'D';
    return { st: st, g: g, B: B };
  }
  function signedPct(g) { var v = Math.round(g * 1000) / 10; return (v >= 0 ? '+' : '') + v.toFixed(1) + '%'; }
  function stageFeedback(p, picked) {
    var s = stageOf(p), lines = ['Year 6: sales ' + signedPct(s.g) + ' on Year 5, ' + s.B + ' rival brands: ' + STAGE_NAME[s.st] + '.'];
    if (picked && picked !== s.st) {
      var big = p.sales[5] >= 1000;
      if ((picked === 'G' || picked === 'M') && s.st === 'D') lines.push('Big is not the same as growing. Sales fell from Year 5 to Year 6.');
      else if (picked === 'G' && s.st === 'I') lines.push('Sales are rising fast, but only ' + s.B + ' brands sell it. The market is still being created.');
      else if (picked === 'M' && s.st === 'G') lines.push('Sales still grew by ' + (Math.round(s.g * 1000) / 10).toFixed(1) + '%. Growth stops only when the rise slows below about 15%.');
      else if (picked === 'D' && s.st === 'M') lines.push('Sales moved by less than 5%. That is a plateau, not a decline.');
      else lines.push('Read the change from Year 5 to Year 6 and the number of rivals.');
      void big;
    }
    return lines;
  }
  function mixKeys(p) {
    var w = p.lines.length, L = 0, d = 0;
    p.lines.forEach(function (l) { L += l.items.length; l.items.forEach(function (it) { if (it[0] === p.depthItem) d = it[1]; }); });
    return { width: w, length: L, depth: d, least: p.leastLine };
  }

  // ------------------------------------------------------------------ scoring (14.6)
  // ans: { sleeve: {v, b}, label: {marked: [ids]}, tray: [bin per tray item], bought: {c, ind}, stamp: {st, mv}, leaflet: {w, l, d, least} }
  function score(p, box, layer, ans) {
    var r = { pts: 0, max: 0, mix: [] };
    if (layer === 'sleeve') {
      r.max = 2;
      if (ans.v === p.verdict) r.pts++; else r.mix.push(['verdict', p.verdict + '>' + ans.v]);
      if (ans.b === p.btype) r.pts++; else r.mix.push(['btype', p.btype + '>' + ans.b]);
    } else if (layer === 'label') {
      r.max = 2;
      var lines = label(p, box.faults), marked = ans.marked || [], errors = 0;
      lines.forEach(function (ln) {
        var m = marked.indexOf(ln.id) >= 0;
        if (ln.faulty && !m) { errors++; r.mix.push(['label', ln.id]); }
        if (!ln.faulty && m) errors++;
      });
      r.errors = errors; r.pts = errors === 0 ? 2 : errors === 1 ? 1 : 0;
    } else if (layer === 'tray') {
      r.max = 6;
      box.tray.forEach(function (it, i) { if (ans.tray[i] === it.key) r.pts++; else r.mix.push(['level', it.key + '>' + ans.tray[i]]); });
    } else if (layer === 'bought') {
      r.max = 1;
      var n = p.notes[box.note], key = noteClass(n), isInd = ['MAT', 'CAP', 'SUP'].indexOf(key) >= 0;
      var chosen = ans.c === 'IND' ? ans.ind : ans.c;
      if (isInd ? (ans.c === 'IND' && ans.ind === key) : ans.c === key) r.pts = 1; else r.mix.push(['class', key + '>' + chosen]);
    } else if (layer === 'stamp') {
      r.max = 2;
      var s = stageOf(p).st;
      if (ans.st === s) r.pts++; else r.mix.push(['stage', s + '>' + ans.st]);
      if (ans.mv === s) r.pts++;
    } else if (layer === 'leaflet') {
      r.max = 4;
      var k = mixKeys(p);
      if (+ans.w === k.width) r.pts++; if (+ans.l === k.length) r.pts++; if (+ans.d === k.depth) r.pts++; if (ans.least === k.least) r.pts++;
    }
    return r;
  }
  var LAYERS = ['sleeve', 'label', 'tray', 'bought', 'stamp', 'leaflet'];
  var LAYER_NAME = { sleeve: 'Sleeve', label: 'Label', tray: 'Tray', bought: 'Bought', stamp: 'Date stamp', leaflet: 'Leaflet' };
  var LAYER_MAX = { sleeve: 2, label: 2, tray: 6, bought: 1, stamp: 2, leaflet: 4 };
  var REVISION = {
    sleeve: 'A good brand name is easy to say, distinctive (not just a description), clear of existing marks, able to stretch to future lines and safe in every market language.',
    label: 'Six declarations: maker\u2019s name and full address, common name, net quantity, month and year of manufacture, MRP incl. of all taxes, consumer care with phone and email. Add a unit sale price (per g, ml, kg or unit) unless the MRP is already the price per unit. Imports add the country of origin.',
    tray: 'Core is the benefit in the buyer\u2019s words. Actual is the thing they hold, including the brand name and the pack. Augmented is the service and promise around it.',
    bought: 'Class comes from the buyer\u2019s behaviour. Who knew they needed it? How many shops did they compare? Did they insist on the brand? And was it bought for a business?',
    stamp: 'Read the change from last year and the number of rivals, not the size of the market.',
    leaflet: 'Width counts lines, length counts all items, depth counts versions of one item.'
  };
  function word(pts, max) { return pts === max ? 'Right' : pts > 0 ? 'Partly right' : 'Not right'; }
  function weakest(pts) { // pts: {layer: n}; lowest share, ties to the earlier layer
    var best = null, bs = 2;
    LAYERS.forEach(function (l) { var s = (pts[l] || 0) / LAYER_MAX[l]; if (s < bs) { bs = s; best = l; } });
    return best;
  }

  G.UB = { ALPHA: ALPHA, VERDICTS: VERDICTS, BTYPES: BTYPES, CLASSES: CLASSES, IND: IND, NAMES: NAMES, LABEL_NAMES: LABEL_NAMES, STAGE_NAME: STAGE_NAME,
    fnv1a: fnv1a, mulberry32: mulberry32, shuffle: shuffle, newCode: newCode, byId: byId, group: group, inr: inr, requiredIds: requiredIds, NVAR: NVAR,
    careOf: careOf, label: label, EXTRA_OK: EXTRA_OK, deal: deal, noteClass: noteClass, classRule: classRule, stageOf: stageOf, stageFeedback: stageFeedback,
    mixKeys: mixKeys, score: score, LAYERS: LAYERS, LAYER_NAME: LAYER_NAME, LAYER_MAX: LAYER_MAX, REVISION: REVISION, word: word, weakest: weakest };
})(typeof window !== 'undefined' ? window : globalThis);
