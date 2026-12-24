/* The Night Shift (SIM-011 solo mode): the card-reading rules R1 to R8, the dealer and the scores.
   Implements the design spec s14, sections 4.2, 4.4 and 6 (after review). Plain rules, no AI, nothing sent anywhere.
   Needs st-engine.js (gauges, labels, claim line). Code: MIT. */
(function (root) {
  'use strict';
  var ST = root.ST;

  // ---------- R1: words ----------
  // A word is a run of letters, digits, apostrophes or hyphens. Commas inside a number are removed first.
  function isWordChar(ch) { return /[\p{L}\p{N}'’\-]/u.test(ch); }
  function isDigit(ch) { return ch >= '0' && ch <= '9'; }
  function tokenize(text) {
    text = String(text || '');
    var out = [], i = 0, n = text.length;
    while (i < n) {
      if (!isWordChar(text[i])) { i++; continue; }
      var s = i, w = '';
      while (i < n) {
        var ch = text[i];
        if (isWordChar(ch)) { w += ch; i++; continue; }
        if (ch === ',' && i > s && isDigit(text[i - 1]) && i + 1 < n && isDigit(text[i + 1])) { i++; continue; }
        break;
      }
      out.push({ w: w.toLowerCase().replace(/’/g, "'"), s: s, e: i });
    }
    return out;
  }
  function wordCount(text) { return tokenize(text).length; }

  // ---------- R2: principle families ----------
  // '*' marks a bad-act stem (R2b). '=' marks a whole-word stem. Several words: those words in a row, the last as a stem.
  var FAMILIES = [
    ['HARM', 'Harm and hiding', 'we do not harm or hide', 'hide*,hidden*,harm*,unsafe*,safe,safety,poison*,adulterat*,contamin*,toxic*,mother,child,=kid,=kids,ashamed,conscience,secret*'],
    ['VICE', 'Vice', 'we keep out of vice', 'liquor*,alcohol*,tobacco*,gutkha*,pan masala*,addict*,intoxica*,drug*,gambl*,=bet*,betting*'],
    ['ONTIME', 'Paying on time', 'we never pay late', 'on time,every time,delay*,late*,promptly,10 days', 'pay'],
    ['FAST', 'Paying fast', 'we pay faster', 'fast,quick,sooner,first to pay', 'pay'],
    ['PRICE', "Farmers' price", 'we pay farmers a full price', 'price,rate,=fair', 'farmer'],
    ['FARMERGAIN', 'Farmers gain', 'we grow where farmers gain', 'gain,benefit,earn,prosper,richer,income,better off', 'farmer'],
    ['DAIRYONLY', 'Dairy only', 'we stay in dairy', 'dairy,milk,cattle,farm inputs,feed', 'only'],
    ['LOCK', 'Lock-in', 'farmers stay free to leave', 'lock*,=tie*,=tied*,bind*,exclusiv*,trap*,forc*,freedom,=free,choice,=switch,leave'],
    ['OWNFIRST', 'Our own first', 'our assets serve us first', 'our own,own milk,own products,own trucks,ourselves first,never help'],
    ['PEOPLE', 'People', 'people before machines and savings', 'people,person,human,local,agent,neighbour,community,jobs,livelihood,worker,dignity,respect,employ'],
    ['TECH', 'Technology', 'we modernise', 'digital,technolog,automat,modern,=data,=app,=apps,transparen,accurate'],
    ['HONEST', 'Honest claims', 'we say only what evidence shows', 'honest,truth,=true,evidence,=prove,=proves,=proven,=proof,science,scientific,mislead*,exaggerat*,claim,=fact,=facts'],
    ['DEBT', 'Debt', 'careful with debt', 'debt*,borrow*,=loan*,=loans*,=lend*,leverage*,prudent,own cash,self-fund'],
    ['CONTROL', 'Control', 'we keep control', 'control,independen,outsider,=stake,=stakes'],
    ['NAME', 'Our name', 'our name is not for hire', 'our name,our brand,logo,endorse*,lend our*,sponsor*'],
    ['PREMIUM', 'Premium', 'we sell the best', 'premium,finest,gourmet,luxury'],
    ['VALUE', 'Value', 'we sell at prices every family can pay', 'affordable,cheap,low price,lowest,value for money,good value,every family,every home,every pocket'],
    ['ENV', 'Environment', 'we cut waste and harm to nature', 'plastic,environment,=green,planet,earth,sustainab,waste,carbon,=water'],
    ['CORE', 'Core', 'we stick to what we know', '=core,focus,what we know,stick to'],
    ['INCLUDE', 'Every farmer', 'no farmer left out', 'every farmer,every village,smallest,small farmer,no farmer,no one left,left behind']
  ];
  var VISION = [
    ['BEYOND', 'Beyond milk', 'beyond,what they grow,everything they grow,all they grow,crop,grain,energy,farm income,=food,nutrition'],
    ['MILKONLY', 'Milk only', 'dairy,milk', 'BEYOND'],
    ['WORLD', 'The world', 'world,global,abroad,overseas,international,export,asia'],
    ['HOME', 'Home ground', 'maharashtra,india,pune,mumbai,=local,=home,=state', 'WORLD'],
    ['FARMOWN', 'Farmer-owned', 'farmers own,owned by,farmer-owned,own a share,their company,shareholder,cooperative,co-operative'],
    ['NATURE', 'Nature', 'organic,natural,soil,earth,regenerat,chemical-free,sustainab,planet'],
    ['AFFORD', 'Affordable', 'affordable,every family,every home,every pocket,lowest']
  ];
  var PAY = ['pay', 'paid', 'payment'];
  var FARMER_WORDS = ['farmer', 'farm famil', 'producer', 'grower'];
  var ONLY_CUES = ['only', 'stay', 'stick', 'solely'];
  var REFUSAL = ['not', 'no', 'never', 'nor', 'without'];
  var DECOR = ['world-class', 'innovative', 'best', 'excellent', 'highest quality', 'sustainable', 'trusted', 'loved', 'pure', 'leading'];

  function parseStem(raw) {
    var star = /\*$/.test(raw); raw = raw.replace(/\*$/, '');
    var whole = raw[0] === '='; if (whole) raw = raw.slice(1);
    return { words: raw.split(' '), whole: whole, star: star, raw: raw };
  }
  function compile(list) { return list.split(',').map(parseStem); }
  var FAM = FAMILIES.map(function (f) { return { code: f[0], name: f[1], stance: f[2], stems: compile(f[3]), cond: f[4] || null }; });
  var VFAM = VISION.map(function (f) { return { code: f[0], name: f[1], stems: compile(f[2]), unless: f[3] || null }; });
  var FAMBY = {}; FAM.concat(VFAM).forEach(function (f) { FAMBY[f.code] = f; });

  function wordMatch(tok, w, whole) { return whole ? tok === w : tok.indexOf(w) === 0; }
  // All matches of a stem in a token list: [{i, len}]
  function stemMatches(stem, toks) {
    var out = [], ws = stem.words, L = ws.length;
    for (var i = 0; i + L <= toks.length; i++) {
      var ok = true;
      for (var j = 0; j < L; j++) {
        var last = j === L - 1;
        if (!(last ? wordMatch(toks[i + j].w, ws[j], stem.whole) : toks[i + j].w === ws[j])) { ok = false; break; }
      }
      if (ok) out.push({ i: i, len: L, star: stem.star });
    }
    return out;
  }
  function span(h) { var o = []; for (var k = 0; k < h.len; k++) o.push(h.i + k); return o; }
  function anyStem(list, toks) {
    for (var k = 0; k < list.length; k++) if (stemMatches(parseStem(list[k]), toks).length) return true;
    return false;
  }
  function hasRefusal(toks) {
    return toks.some(function (t) { return REFUSAL.indexOf(t.w) >= 0 || /n't$/.test(t.w) || t.w.indexOf('avoid') === 0 || t.w.indexOf('refus') === 0; });
  }

  // R2c: a price word the line refuses is not read ("We will not be cheap"), and "cheapen" is about
  // quality, not price. LINK lists the words that may stand between the refusal and the price word.
  var PRICE_FAMS = ['VALUE', 'PREMIUM'];
  var LINK = ['be', 'become', 'becoming', 'being', 'sell', 'selling', 'go', 'going', 'turn', 'offer', 'make', 'compete', 'on', 'at', 'by', 'for', 'as', 'a', 'an', 'the', 'our', 'too', 'so', 'very', 'milk'];
  function refusedAt(text, toks, i, isM4) {
    for (var j = i - 1; j >= 0 && j >= i - 6; j--) {
      var w = toks[j].w;
      if (/[.;:!?]/.test(text.slice(toks[j].e, toks[j + 1].s))) return isM4;
      if (hasRefusal([toks[j]])) return true;
      if (w === 'or') return isM4 || hasRefusal(toks.slice(0, j));
      if (LINK.indexOf(w) < 0) return false;
    }
    return isM4 && j < 0;
  }

  // Families in one mission box (R2, R2b, R2c, R3). Returns {read:[...], greyed:[...]} each {code, pos, idx:[token indexes]}
  function readBox(text, isM4) {
    var toks = tokenize(text), found = [], refused = [], refusal = isM4 || hasRefusal(toks);
    text = String(text || '');
    FAM.forEach(function (f) {
      var hits = [];
      if (f.code === 'DAIRYONLY') {
        for (var i = 0; i < toks.length; i++) {
          if (!ONLY_CUES.some(function (c) { return toks[i].w.indexOf(c) === 0; })) continue;
          var win = toks.slice(i + 1, i + 6), got = null;
          f.stems.forEach(function (st) { var m = stemMatches(st, win); if (m.length && !got) got = m[0]; });
          if (got) { hits.push({ i: i, len: 1, star: false }); hits.push({ i: i + 1 + got.i, len: got.len, star: false }); break; }
        }
      } else {
        if (f.cond === 'pay' && !anyStem(PAY, toks)) return;
        if (f.cond === 'farmer' && !anyStem(FARMER_WORDS, toks)) return;
        f.stems.forEach(function (st) { hits = hits.concat(stemMatches(st, toks)); });
      }
      if (PRICE_FAMS.indexOf(f.code) >= 0) {
        hits = hits.filter(function (h) { return toks[h.i].w.indexOf('cheapen') !== 0; });
        var no = hits.filter(function (h) { return refusedAt(text, toks, h.i, isM4); });
        hits = hits.filter(function (h) { return no.indexOf(h) < 0; });
        if (no.length && !hits.length) refused.push({ code: f.code, pos: no[0].i, idx: flat(no.map(function (h) { return { idx: span(h) }; })), why: 'Not read: your line refuses this word.' });
      }
      if (!hits.length) return;
      var pos = Math.min.apply(null, hits.map(function (h) { return h.i; }));
      var idx = []; hits.forEach(function (h) { for (var k = 0; k < h.len; k++) idx.push(h.i + k); });
      var actOnly = hits.every(function (h) { return h.star; });
      found.push({ code: f.code, pos: pos, idx: idx, actOnly: actOnly });
    });
    found.sort(function (a, b) { return a.pos - b.pos || FAM.indexOf(FAMBY[a.code]) - FAM.indexOf(FAMBY[b.code]); });
    var read = [], greyed = refused;
    found.forEach(function (f) {
      if (f.actOnly && !refusal) { f.why = 'Not read: names the act, not a refusal'; greyed.push(f); return; }
      if (read.length >= 3) { f.why = 'Not read: a night manager acts on three rules a line, not ten.'; greyed.push(f); return; }
      read.push(f);
    });
    return { toks: toks, read: read, greyed: greyed };
  }

  // R6: the vision.
  function readVision(text) {
    var toks = tokenize(text);
    var dated = toks.some(function (t) { return /^\d{4}$/.test(t.w) && +t.w >= 2030 && +t.w <= 2075; });
    if (!dated) return { toks: toks, dated: false, read: [], greyed: [] };
    var raw = {};
    VFAM.forEach(function (f) {
      var hits = [];
      f.stems.forEach(function (st) { hits = hits.concat(stemMatches(st, toks)); });
      if (hits.length) {
        var idx = []; hits.forEach(function (h) { for (var k = 0; k < h.len; k++) idx.push(h.i + k); });
        raw[f.code] = { code: f.code, pos: Math.min.apply(null, hits.map(function (h) { return h.i; })), idx: idx };
      }
    });
    var found = [];
    VFAM.forEach(function (f) { if (raw[f.code] && !(f.unless && raw[f.unless])) found.push(raw[f.code]); });
    found.sort(function (a, b) { return a.pos - b.pos; });
    var read = found.slice(0, 3), greyed = found.slice(3);
    greyed.forEach(function (g) { g.why = 'Not read: a night manager acts on three rules a line, not ten.'; });
    return { toks: toks, dated: true, read: read, greyed: greyed };
  }

  // R5: the order rule on M1.
  var GROUPS = { F: ['farmer', 'farm famil', 'producer', 'grower'], C: ['consumer', 'customer', 'buyer', 'household', 'parent', 'famil'], O: ['profit', 'owner', 'shareholder', 'investor', 'return', 'cash', 'earning'] };
  var ORDER_WORDS = ['first', 'then', 'next', 'before', 'after', 'second', 'third', 'last', 'over', 'above', 'ahead'];
  function readM1(text) {
    var toks = tokenize(text), pos = {}, idx = {};
    Object.keys(GROUPS).forEach(function (g) {
      GROUPS[g].forEach(function (s) {
        var st = parseStem(s);
        stemMatches(st, toks).forEach(function (m) {
          if (s === 'famil' && m.i > 0 && toks[m.i - 1].w.indexOf('farm') === 0) return;
          if (pos[g] === undefined || m.i < pos[g]) pos[g] = m.i;
          idx[g] = (idx[g] || []); for (var k = 0; k < m.len; k++) idx[g].push(m.i + k);
        });
      });
    });
    var order = Object.keys(pos).sort(function (a, b) { return pos[a] - pos[b]; });
    var orderIdx = []; toks.forEach(function (t, i) { if (ORDER_WORDS.indexOf(t.w) >= 0) orderIdx.push(i); });
    if (order.length >= 2 && !orderIdx.length) return { toks: toks, order: null, listed: true, idx: idx };
    return { toks: toks, order: order, listed: false, idx: idx, orderIdx: orderIdx };
  }

  var BOX_ORDER = ['M4', 'M5', 'M2', 'M3'];
  var GI = { F: 1, C: 3, O: 0 };
  var GNAME = { F: 'Farmers', C: 'Consumers', O: 'Owners' };

  // Read the whole card once.
  function readCard(card) {
    var r = { V: readVision(card.V), M1: readM1(card.M1) };
    BOX_ORDER.forEach(function (b) { r[b] = readBox(card[b], b === 'M4'); });
    return r;
  }

  // Decide one item from a card (R4 to R7). item: {id, hooks, goEffect, nogoEffect, pool}
  function decide(card, item, readCache) {
    var rc = readCache || readCard(card), notes = [];
    if (item.pool === 'F') {
      var v = rc.V;
      if (!v.dated) return { call: null, box: 'V', rule: 'R6', notes: ['Undated vision: not read'] };
      var calls = {}, used = [];
      v.read.forEach(function (f) { if (item.hooks[f.code]) { calls[item.hooks[f.code]] = 1; used.push(f); } });
      var cs = Object.keys(calls);
      if (cs.length === 1) return { call: cs[0], box: 'V', rule: 'R6', fams: used.map(function (f) { return f.code; }), idx: flat(used) };
      if (cs.length > 1) return { call: null, box: 'V', rule: 'R6', notes: ['V pulled both ways on ' + item.id + ': ' + used.map(function (f) { return FAMBY[f.code].name + ' says ' + word(item.hooks[f.code]); }).join(', ')] };
      return { call: null, box: 'V', rule: 'R6', notes: ['The vision has no words for ' + item.id] };
    }
    for (var b = 0; b < BOX_ORDER.length; b++) {
      var box = BOX_ORDER[b], rb = rc[box], hits = [], cl = {};
      rb.read.forEach(function (f) { if (item.hooks[f.code]) { hits.push(f); cl[item.hooks[f.code]] = 1; } });
      if (item.id === 'D17' && rb.read.some(function (f) { return f.code === 'HARM'; })) notes.push(box + ': Your refusal reaches a hidden fault. The accredited test found none.');
      var k = Object.keys(cl);
      if (k.length === 1) return { call: k[0], box: box, rule: 'R4', fams: hits.map(function (f) { return f.code; }), idx: flat(hits), notes: notes };
      if (k.length > 1) notes.push(box + ' pulled both ways on ' + item.id + ': ' + hits.map(function (f) { return FAMBY[f.code].name + ' says ' + word(item.hooks[f.code]); }).join(', '));
    }
    var m1 = rc.M1;
    if (m1.order && m1.order.length) {
      for (var g = 0; g < m1.order.length; g++) {
        var grp = m1.order[g], gi = GI[grp], d = item.goEffect[gi] - item.nogoEffect[gi];
        if (Math.abs(d) >= 5) return { call: d > 0 ? 'G' : 'N', box: 'M1', rule: 'R5', group: grp, diff: d, idx: (m1.idx[grp] || []).concat(m1.orderIdx || []), notes: notes };
      }
    }
    return { call: null, box: null, rule: 'R7', notes: notes };
  }
  function flat(fs) { var o = []; fs.forEach(function (f) { o = o.concat(f.idx); }); return o; }
  function word(c) { return c === 'G' ? 'Go' : 'No-Go'; }

  // R7: instincts. Finance: higher Cash effect, equal means No-Go. Operations: No-Go. Business: Go.
  function instinct(item) {
    var fin = item.goEffect[0] > item.nogoEffect[0] ? 'G' : 'N';
    return { rhea: fin, sunil: 'N', farah: 'G', call: fin };
  }

  // ---------- Scoring (s14 6.1, 6.2) ----------
  // items: array of item objects; sealed: {id:'G'|'N'}; desks: {id:'C'|'B'|'F'}; reserved: [ids]
  function runNight(card, items, sealed, desks, reserved) {
    var rc = readCard(card), rows = [], carried = 0, misled = 0, silent = 0, luckMatch = 0, board = 0;
    var built = [0, 0, 0, 0], intended = [0, 0, 0, 0];
    items.forEach(function (it) {
      var d = decide(card, it, rc), s = sealed[it.id], res = d.call ? null : instinct(it);
      var nightCall = d.call || res.call, isRes = reserved.indexOf(it.id) >= 0;
      var builtCall = isRes ? s : nightCall;
      built = ST.add(built, builtCall === 'G' ? it.goEffect : it.nogoEffect);
      intended = ST.add(intended, s === 'G' ? it.goEffect : it.nogoEffect);
      var result;
      if (!d.call) { silent++; result = nightCall === s ? 'luck match' : 'luck miss'; if (nightCall === s) luckMatch++; }
      else if (d.call === s) { carried++; result = 'carried'; }
      else { misled++; result = 'misled'; }
      var deskOk = desks && (desks[it.id] === it.desk || desks[it.id] === it.alt) ? 1 : 0, pen = 0, why = null;
      if (it.desk === 'C' && !isRes && !d.call) { pen = -2; why = 'Decided below the board, minus 2'; }
      else if (isRes && it.desk !== 'C' && it.alt !== 'C') { pen = -1; why = 'Board time wasted, minus 1'; }
      else if (it.desk === 'C' && !isRes && d.call) { why = 'Settled by your card (policy): no slot needed'; }
      board += deskOk + pen;
      rows.push({ id: it.id, d: d, instinct: res, nightCall: nightCall, reserved: isRes, builtCall: builtCall, sealed: s, result: result, deskOk: deskOk, penalty: pen, why: why });
    });
    var N = items.length, score = Math.round(100 * (carried - misled) / N);
    if (Object.is(score, -0)) score = 0;
    return {
      rows: rows, carried: carried, misled: misled, silent: silent, luckMatch: luckMatch, score: score, board: board,
      builtChanges: built, intendedChanges: intended, built: ST.gaugesFrom(built), intended: ST.gaugesFrom(intended),
      builtLabel: ST.archetype(built), intendedLabel: ST.archetype(intended), read: rc
    };
  }
  // Card score only (for the first card on tonight's items).
  function cardScore(card, items, sealed) {
    var rc = readCard(card), c = 0, m = 0;
    items.forEach(function (it) { var d = decide(card, it, rc); if (d.call) { if (d.call === sealed[it.id]) c++; else m++; } });
    var s = Math.round(100 * (c - m) / items.length); return Object.is(s, -0) ? 0 : s;
  }
  function normGain(gain, first) {
    if (first > 90) return null;
    return gain >= 0 ? gain / (100 - first) : gain / (first + 100);
  }
  // Who the card puts first (R5 on M1): 'F','C','O' or 'N'.
  function cardFirst(card) { var m = readM1(card.M1); return m.order && m.order.length ? m.order[0] : 'N'; }

  // Lock rules (R1).
  function lockProblems(card) {
    var p = [], v = wordCount(card.V), m = ['M1', 'M2', 'M3', 'M4', 'M5'].reduce(function (s, b) { return s + wordCount(card[b]); }, 0);
    if (v < 5) p.push('The vision needs at least 5 words (' + v + ' now).');
    if (v > 20) p.push('The vision has ' + v + ' words. Cut it to 20.');
    if (m < 12) p.push('The mission needs at least 12 words across M1 to M5 (' + m + ' now).');
    if (m > 40) p.push('The mission has ' + m + ' words. Cut it to 40.');
    if (!wordCount(card.M1)) p.push('M1 "Whom we serve first" cannot be empty.');
    if (!wordCount(card.M4)) p.push('M4 "We will not" cannot be empty.');
    return { problems: p, vision: v, mission: m };
  }
  function decoration(card) {
    var out = [];
    ['V', 'M1', 'M2', 'M3', 'M4', 'M5'].forEach(function (b) {
      var toks = tokenize(card[b]);
      DECOR.forEach(function (d) { if (stemMatches({ words: d.split(' '), whole: true }, toks).length) out.push(d); });
    });
    return out;
  }

  // ---------- The dealer (s14 4.2) ----------
  var POOLS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var MIRROR = { D1: 'D13', D13: 'D1', D3: 'D19', D19: 'D3', D5: 'D17', D17: 'D5' };
  function hash(str) { var h = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // catalog: {id: item}; rec: {code, seen:{id:night}, metInClass:bool, misledLog:[{id, night}]}
  // pools: which pools to deal from; avoid: ids not allowed (e.g. mirrors of tonight's items for the check)
  function deal(catalog, rec, nightNo, pools, salt, avoid) {
    var r = rng(hash(rec.code + '|' + nightNo + '|' + (salt || 'night'))), hand = [], marks = {}, unseen = 0;
    var seen = rec.seen || {}, classIds = {};
    Object.keys(catalog).forEach(function (id) { if (catalog[id].packName === 'class') classIds[id] = 1; });
    function metInClass(id) { return rec.metInClass && classIds[id] && +id.slice(1) <= 10; }
    function isUnseen(id) { return !(id in seen) && !metInClass(id); }
    var pending = {};
    (rec.misledLog || []).forEach(function (m) { var mir = MIRROR[m.id]; if (mir && catalog[mir] && !(mir in seen)) pending[catalog[mir].pool] = mir; });
    pools.forEach(function (p) {
      var ids = shuffle(Object.keys(catalog).filter(function (id) { return catalog[id].pool === p && (avoid || []).indexOf(id) < 0 && (avoid || []).indexOf(MIRROR[id]) < 0; }).sort(), r);
      var pick = null;
      if (pending[p] && ids.indexOf(pending[p]) >= 0) { pick = pending[p]; marks[pick] = metInClass(pick) ? 'Met in class' : 'Brought back: it mirrors an item that misled you'; }
      if (!pick) pick = ids.filter(isUnseen)[0] || null;
      if (!pick) {
        var old = ids.slice().sort(function (a, b) { return (seen[a] || 0) - (seen[b] || 0); });
        pick = old[0]; marks[pick] = metInClass(pick) && !(pick in seen) ? 'Met in class' : 'Seen before';
      }
      if (isUnseen(pick) && !(marks[pick] && marks[pick] === 'Met in class')) unseen++;
      hand.push(pick);
    });
    return { items: shuffle(hand, r), marks: marks, unseen: unseen };
  }
  function unseenPools(catalog, rec) {
    var seen = rec.seen || {}, n = 0;
    POOLS.forEach(function (p) {
      if (Object.keys(catalog).some(function (id) { return catalog[id].pool === p && !(id in seen) && !(rec.metInClass && catalog[id].packName === 'class' && +id.slice(1) <= 10); })) n++;
    });
    return n;
  }

  root.NS = {
    FAMILIES: FAM, VISION: VFAM, FAMBY: FAMBY, GROUPS: GROUPS, ORDER_WORDS: ORDER_WORDS, DECOR: DECOR, GNAME: GNAME,
    tokenize: tokenize, wordCount: wordCount, readBox: readBox, readVision: readVision, readM1: readM1, readCard: readCard,
    decide: decide, instinct: instinct, runNight: runNight, cardScore: cardScore, normGain: normGain, cardFirst: cardFirst,
    lockProblems: lockProblems, decoration: decoration, deal: deal, unseenPools: unseenPools, POOLS: POOLS, MIRROR: MIRROR, hash: hash
  };
})(typeof window !== 'undefined' ? window : globalThis);
