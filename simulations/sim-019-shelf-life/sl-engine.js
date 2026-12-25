/* SIM-019 Shelf Life: team engine (spec S06, sections 6.1 and 6.3 to 6.13).
   Everything the team bench computes. Public by design: formulas, tile fits and costs are the lesson.
   The market itself (category sales, rival brands, check digits) is NOT here: it lives in the facilitator's
   private file and reaches each phone only through the Pulse rows the team types from the projector.
   Kalrav Devices and every number below are invented and illustrative. MIT licence. */
(function (G) {
  'use strict';

  var IDEAS = ['WE', 'TW', 'KH', 'SW', 'HA', 'RA'];
  var IDEA_NAMES = {
    WE: 'Wired earphones with mic', TW: 'Wireless earbuds, 40-hour case', KH: "Kids' headphones with a safe-volume limit",
    SW: 'Smartwatch under Rs 2,000 in shops', HA: 'Hearing-assist earbuds for older adults', RA: 'Open-ear helmet audio for delivery riders'
  };
  var GENERIC = { WE: 'Wired earphones with mic', TW: 'Wireless earbuds', KH: "Kids' headphones", SW: 'Smartwatch', HA: 'Hearing-assist earbuds', RA: 'Helmet audio set' };
  // C0: last year's test-market sales, printed on the public idea card ('000 units).
  var C0 = { WE: 9600, TW: 40, KH: 12, SW: 15, HA: 3, RA: 6 };

  // 6.3 weights and price-band reach by stage
  var STAGES = ['I', 'G', 'M', 'D'];
  var STAGE_NAME = { I: 'Introduction', G: 'Growth', M: 'Maturity', D: 'Decline' };
  var W = { I: [0.60, 0.30, 0.10], G: [0.30, 0.50, 0.20], M: [0.10, 0.50, 0.40], D: [0.05, 0.35, 0.60] };
  var REACH = { I: { Q1: 0.60, Q2: 0.90, Q3: 1.00 }, G: { Q1: 0.80, Q2: 1.00, Q3: 0.70 }, M: { Q1: 1.00, Q2: 0.90, Q3: 0.35 }, D: { Q1: 1.00, Q2: 0.70, Q3: 0.20 } };

  // 6.4 base price to Kalrav and base unit cost, rupees
  var PB = { WE: [150, 220, 350], TW: [700, 1100, 2200], KH: [600, 900, 1500], SW: [900, 1400, 2600], HA: [1500, 2500, 4500], RA: [800, 1200, 2000] };
  var UB = { WE: [70, 100, 170], TW: [380, 600, 1200], KH: [300, 450, 800], SW: [520, 800, 1500], HA: [800, 1300, 2400], RA: [420, 650, 1100] };

  // 6.5 tiles
  var QUAL = { Q1: { name: 'Basic quality', fit: [0, 1, 5] }, Q2: { name: 'Standard quality', fit: [2, 4, 2] }, Q3: { name: 'Premium quality', fit: [5, 3, -1] } };
  var FEAT = {
    F1: { name: 'Long battery', fit: [2, 3, 0], cost: 60 }, F2: { name: 'Sweat and water resistance', fit: [1, 2, 0], cost: 30 },
    F3: { name: 'Active noise cancellation', fit: [4, 2, -1], cost: 200 }, F4: { name: 'Fast charging', fit: [2, 2, 0], cost: 40 },
    F5: { name: 'Companion app', fit: [3, 1, -1], cost: 25 }, F6: { name: 'Safe-volume limiter', fit: [1, 3, 0], cost: 20 },
    F7: { name: 'Health sensors', fit: [4, 1, -1], cost: 150 }, F8: { name: 'Voice assistant and live translate', fit: [4, 0, -1], cost: 90 }
  };
  var FKEYS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'];
  var REL = {
    WE: [0, 1, 0, 0, 0, 0.5, 0, 0], TW: [1.5, 1, 1.5, 1, 1, 0, 0, 0.5], KH: [1, 0.5, 0.5, 0.5, 1, 1.5, 0, 0],
    SW: [1.5, 1, 0, 1, 1.5, 0, 1.5, 0.5], HA: [1, 0.5, 1, 0.5, 1, 0, 1, 1], RA: [1, 1.5, 0, 1, 0.5, 0, 0, 1]
  };
  var DES = { D1: { name: 'Plain black', fit: [0, 1, 2], cost: 0 }, D2: { name: 'Colour range', fit: [1, 2, 1], cost: 15 },
    D3: { name: 'Rugged', fit: [1, 2, 1], cost: 35 }, D4: { name: 'Signature design', fit: [3, 1, -1], cost: 80 } };
  var PACK = { N1: { name: 'Plain carton', fit: [0, 0, 1], cost: 8 }, N2: { name: 'Premium window box', fit: [2, 1, -1], cost: 30 },
    N3: { name: 'Plastic-free card pack', fit: [0, 2, 1], cost: 14 }, N4: { name: 'Twin value pack', fit: [0, 0, 3], cost: 15 } };
  var SERV = {
    S1: { name: '1-year warranty', fit: [0, 2, 1], cost: 8 }, S2: { name: '2-year warranty', fit: [1, 4, 1], cost: 20 },
    S3: { name: '48-hour doorstep replacement', fit: [1, 3, 0], cost: 25 }, S4: { name: 'Service centres in 100 cities', fit: [0, 3, 1], cost: 35 },
    S5: { name: 'Helpline in 8 Indian languages', fit: [0, 2, 2], cost: 12 }, S6: { name: 'Try-before-you-buy demo', fit: [2, 2, 0], cost: 30 },
    S7: { name: 'No-cost EMI', fit: [1, 2, 0], cost: 6 }, S8: { name: 'App support and updates', fit: [2, 1, 0], cost: 15 },
    S9: { name: 'Hearing and fit check camps', fit: [0, 1, 1], cost: 35 }, S10: { name: 'Bulk set-up and training', fit: [0, 0, 0], cost: 18 }
  };
  var SKEYS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];
  var CORE_FIT = { B: [0, 2, 0], F: [0, 0, 0], A: [0, -1, 0] };
  var CORE_KIND_NAME = { B: 'benefit', F: 'feature', A: 'service' };
  // Core-strip kinds, stored encoded so they cannot be read at a glance (choosing the benefit strip is the G1 decision).
  var CK_ENC = 'DQMNFAMXcHEJBw0QAxd3dgkH', CK_KEY = 'KALRAV17', CK = null;
  function coreKind(idea, code) {
    if (!CK) {
      var raw = typeof atob === 'function' ? atob(CK_ENC) : Buffer.from(CK_ENC, 'base64').toString('binary'), s = '';
      for (var i = 0; i < raw.length; i++) s += String.fromCharCode(raw.charCodeAt(i) ^ CK_KEY.charCodeAt(i % CK_KEY.length));
      CK = s;
    }
    var i2 = IDEAS.indexOf(idea), j = ['C1', 'C2', 'C3'].indexOf(code);
    if (i2 < 0 || j < 0) return null;
    return CK.charAt(i2 * 3 + j);
  }

  // 6.8 Shopping Trip tables
  var AW = { WE: [95, 95, 95, 95, 95, 95, 95, 95], TW: [60, 70, 80, 85, 90, 92, 93, 94], KH: [70, 72, 75, 78, 80, 82, 84, 85],
    SW: [55, 65, 75, 80, 80, 78, 75, 72], HA: [15, 18, 22, 26, 30, 33, 36, 38], RA: [50, 60, 70, 75, 80, 82, 83, 84] };
  var CMP = { WE: { I: 1.2, G: 1.2, M: 1.2, D: 1.0 }, TW: { I: 3.5, G: 3.0, M: 2.4, D: 1.8 }, KH: { I: 3.8, G: 3.5, M: 3.2, D: 3.0 },
    SW: { I: 3.2, G: 2.8, M: 2.0, D: 1.6 }, HA: { I: 4.0, G: 3.6, M: 3.2, D: 3.0 }, RA: { I: 3.0, G: 2.6, M: 2.2, D: 2.0 } };
  var CLASSES = ['Convenience', 'Shopping', 'Specialty', 'Unsought'];

  // 6.10 bulk order and private label
  var BULK = {
    WE: { units: 300, price: 130, buyer: 'BPO chain that replaces agents\u2019 headsets every few months', cls: 'SUP' },
    TW: { units: 20, price: 1050, buyer: 'Call-centre company equipping 2,000 home-based agents', cls: 'CAP' },
    KH: { units: 60, price: 380, buyer: 'Toy maker fitting your driver and limiter module into a talking toy', cls: 'MAT' },
    SW: { units: 12, price: 1250, buyer: 'Warehouse operator tracking shift time and safety alerts for staff', cls: 'CAP' },
    HA: { units: 3, price: 2300, buyer: 'ENT hospital chain lending units to patients during hearing trials', cls: 'CAP' },
    RA: { units: 25, price: 1000, buyer: 'Quick-commerce fleet operator equipping its riders', cls: 'CAP' }
  };
  var IND_CLASS = { MAT: 'Industrial: materials and parts', CAP: 'Industrial: capital item (installation or accessory equipment)', SUP: 'Industrial: supplies and services' };
  var IND_WHY = {
    WE: 'Headsets the BPO wears out and replaces every few months are used up in running the business: operating supplies.',
    TW: 'Earbuds the company gives its agents to do their work, for years, are equipment that helps it run: a capital item (accessory equipment).',
    KH: 'Your module becomes part of the toy maker\u2019s product: materials and parts (component parts).',
    SW: 'Watches the warehouse uses for years to run its shifts are accessory equipment: a capital item.',
    HA: 'Units the hospital lends during hearing trials are equipment used to deliver its service: a capital item (accessory equipment).',
    RA: 'Helmet audio the fleet fits for its riders is equipment used for years to deliver its service: a capital item (accessory equipment).'
  };
  var PLU = { WE: 400, TW: 60, KH: 15, SW: 50, RA: 20 };
  var REVIVE = { WE: 1.05, TW: 1.3, KH: 1.4, SW: 1.0, HA: 1.3, RA: 1.6 };

  // 6.11 items X1 to X8
  var ITEMS = {
    X1: { type: 'Down-stretch (budget version)', e: { I: 0.20, G: 0.20, M: 0.35, D: 0.50 }, can: 0.15, mult: 0.5, fixed: 12, line: false },
    X2: { type: 'Up-stretch (premium version)', e: { I: 0.15, G: 0.15, M: 0.10, D: 0.05 }, can: 0.05, mult: 1.8, fixed: 12, line: false },
    X3: { type: 'Colour variants (three colours)', e: { I: 0.08, G: 0.08, M: 0.08, D: 0.08 }, can: 0.03, mult: 1.0, fixed: 12, line: false },
    X4: { type: 'Pack variant', e: { I: 0.10, G: 0.10, M: 0.10, D: 0.10 }, can: 0.04, mult: 0.9, fixed: 12, line: false },
    X5: { type: 'New line, same plant and same shops', e: { I: 0.25, G: 0.25, M: 0.25, D: 0.25 }, can: 0, mult: 0.8, fixed: 12, line: true, rel: 'both' },
    X6: { type: 'New line, same plant and same shops', e: { I: 0.25, G: 0.25, M: 0.25, D: 0.25 }, can: 0, mult: 0.8, fixed: 12, line: true, rel: 'both' },
    X7: { type: 'New line, same shops, new supplier', e: { I: 0.18, G: 0.18, M: 0.18, D: 0.18 }, can: 0, mult: 0.7, fixed: 22, line: true, rel: 'shop' },
    X8: { type: 'New line, unrelated', e: { I: 0.10, G: 0.10, M: 0.10, D: 0.10 }, can: 0, mult: 0.6, fixed: 32, line: true, rel: 'none' }
  };
  var XKEYS = ['X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'X8'];
  var ITEM_NAMES = {
    X1: { WE: 'Rs 99-class basic earphones, no mic', TW: 'Budget earbuds, 20-hour case', KH: "Basic wired kids' headphones", SW: 'Rs 999-class fitness band', HA: 'Basic wired hearing amplifier', RA: 'Basic clip-on helmet speaker' },
    X2: { WE: 'Braided-cable earphones, metal body', TW: 'Premium earbuds with stronger noise cancellation', KH: "Kids' wireless with parent app", SW: 'AMOLED smartwatch with calling', HA: 'Rechargeable, app-tuned model', RA: 'Helmet intercom with noise filter' },
    X3: { WE: 'Neon colours', TW: 'Three new colours', KH: 'Cartoon prints', SW: 'Strap colours', HA: 'Skin-tone shades', RA: 'High-visibility colours' },
    X4: { WE: 'Family 3-pack', TW: 'Earbuds plus cable combo', KH: 'Sibling 2-pack', SW: 'Watch plus strap gift box', HA: 'Spare tips and batteries kit', RA: 'Fleet 10-pack' },
    X5: { WE: 'USB-C earphones for new phones', TW: 'Neckband earphones', KH: 'Earbuds for teenagers', SW: "Kids' GPS watch", HA: 'TV listening headset for elders', RA: 'Helmet intercom for touring bikers' },
    X6: { WE: 'Phone charging cables', TW: 'Charging cases and cables', KH: "Kids' bedtime speaker", SW: 'Smart ring', HA: 'Spare chargers and carry case', RA: 'Phone mount with charger' },
    X7: { WE: 'Wired gaming headset', TW: 'Bluetooth party speaker', KH: 'Study lamp with speaker', SW: 'Bluetooth speaker', HA: 'Big-button phone for elders', RA: 'Rain jacket for riders' },
    X8: { WE: 'Steel water bottles', TW: 'Laptop bags', KH: 'School bags', SW: 'Wall clocks', HA: 'Massage oil', RA: 'Kitchen timers' }
  };
  var LAUNCH = { U: 0, S: 10, N: 30 };
  var BT_NAME = { U: 'Umbrella', S: 'Sub-brand', N: 'New brand' };

  // ------------------------------------------------------------------ small helpers
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(w, f) { return w[0] * f[0] + w[1] * f[1] + w[2] * f[2]; }
  function has(arr, x) { return arr.indexOf(x) >= 0; }
  function qi(q) { return q === 'Q1' ? 0 : q === 'Q2' ? 1 : 2; }

  // 6.3 stage rule
  function stageOf(C, Cprev, B) {
    var g = C / Cprev - 1;
    if (B <= 3 && g > 0) return 'I';
    if (g >= 0.15) return 'G';
    if (g >= -0.05) return 'M';
    return 'D';
  }
  // 6.2 check digit for a typed Pulse row
  function checkDigit(ca, ba, cb, bb) { return (Number(ca) + Number(ba) + Number(cb) + Number(bb)) % 10; }

  // 6.4 price and cost of a build
  function priceCost(idea, b) {
    var FC = 0; b.f.forEach(function (f) { FC += FEAT[f].cost; });
    var k = b.n === 'N4' ? 0.9 : 1;
    var p = Math.round((PB[idea][qi(b.q)] + 1.2 * FC) * k);
    var u = UB[idea][qi(b.q)] + FC + DES[b.d].cost + (b.n ? PACK[b.n].cost : 0);
    var F = 0; b.s.forEach(function (s) { F += SERV[s].cost; });
    return { FC: FC, p: p, u: u, m: p - u, F: F };
  }
  // Business analysis on T-1: price to Kalrav and unit cost at Standard quality, no features.
  function analysis(idea) {
    var p = PB[idea][1], u = UB[idea][1], m = p - u;
    return { p: p, u: u, m: m, dev: 50, be: 5000000 / m / 1000 }; // break-even in '000 units
  }
  function liveTotals(idea, b) {
    var pc = priceCost(idea, { q: b.q || 'Q2', f: b.f || [], d: b.d || 'D1', n: b.n || null, s: b.s || [] });
    pc.be = pc.m > 0 ? (5000000 + pc.F * 100000) / pc.m / 1000 : null; // '000 units to cover development plus a year of services
    return pc;
  }

  // R4 slot rules: returns null if the build is valid, else a message in words.
  function validate(b, needPack) {
    if (!b.core) return 'Choose one core strip for the centre.';
    if (!b.q) return 'Choose one quality tile.';
    if (b.f.length > 3) return 'Three features is the limit.';
    if (!b.d) return 'Choose one design tile.';
    if (b.s.length > 4) return 'Four services is the limit.';
    if (has(b.s, 'S1') && has(b.s, 'S2')) return 'S1 and S2 never go together: choose one warranty.';
    if (needPack && !b.n) return 'Choose one pack tile.';
    return null;
  }
  // R7: number of tile changes between two builds (adding, removing or swapping one tile counts once).
  function countChanges(a, b) {
    var n = 0;
    ['core', 'q', 'd', 'n'].forEach(function (k) { if (a[k] !== b[k]) n++; });
    function setDiff(x, y) {
      var rem = x.filter(function (t) { return !has(y, t); }).length, ad = y.filter(function (t) { return !has(x, t); }).length;
      return Math.max(rem, ad);
    }
    return n + setDiff(a.f, b.f) + setDiff(a.s, b.s);
  }

  // 6.6 Name Desk
  var DESC = 'audio sound sonic music beat beats bass tune tunes ear ears earphone earphones bud buds pod pods wireless wire blue tooth smart watch time fit fitness kid kids child safe hear hearing clear rider ride helmet best super ultra pro max plus mega cool power star india indian digital tech one x go life band ring health care'.split(' ');
  var MARKS = 'boat noise fireboltt ptron boult mivi zebronics portronics jbl sony skullcandy realme oneplus samsung apple airpods truke gizmore crossbeats ambrane govo hammer oppo redmi xiaomi nothing cmf beats bose sennheiser philips infinix titan fastrack amazfit pebble dizo lava intex itel tecno marshall jabra audiotechnica soundcore anker'.split(' ');
  var NARROW = ['bud', 'buds', 'pod', 'pods', 'ear', 'ears', 'watch', 'kid', 'kids', 'hear', 'helmet', 'rider', 'ride', 'wire', 'ring', 'band'];
  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function nameDesk(raw) {
    var name = String(raw || '').trim();
    var L = name.toLowerCase().replace(/[\s-]+/g, '');
    var runs = L.match(/[aeiouy]+/g), syl = Math.max(1, runs ? runs.length : 0);
    var cons = L.match(/[b-df-hj-np-tv-xz]+/g) || [], maxCons = 0;
    cons.forEach(function (r) { if (r.length > maxCons) maxCons = r.length; });
    var easyWhy = '';
    if (!/^[a-z]+$/.test(L)) easyWhy = 'Use letters only (a to z).';
    else if (L.length < 3 || L.length > 10) easyWhy = 'Keep it between 3 and 10 letters (this one has ' + L.length + ').';
    else if (syl > 3) easyWhy = 'At most three syllables (this one has ' + syl + ').';
    else if (maxCons >= 4) easyWhy = 'Four or more consonants in a row are hard to say.';
    var easy = !easyWhy;
    // Distinctive: fails if L splits completely into descriptive words
    var ok = [true];
    for (var i = 1; i <= L.length; i++) {
      ok[i] = false;
      for (var k = 0; k < i; k++) if (ok[k] && has(DESC, L.slice(k, i))) { ok[i] = true; break; }
    }
    var distinctive = !(L.length > 0 && ok[L.length]);
    var near = null;
    if (L.indexOf('kalrav') < 0) for (var m = 0; m < MARKS.length; m++) if (lev(L, MARKS[m]) <= 1) { near = MARKS[m]; break; }
    var clear = !near;
    var narrow = NARROW.some(function (w) { return L.length > w.length - 1 && (L.slice(0, w.length) === w || L.slice(-w.length) === w); });
    var np = (easy ? 1 : 0) + (distinctive ? 1 : 0) + (clear ? 1 : 0);
    return {
      name: name, L: L, easy: easy, distinctive: distinctive, clear: clear, near: near, narrow: narrow, np: np, syllables: syl,
      msg: {
        easy: easy ? 'Easy to say: ' + syl + ' syllable' + (syl > 1 ? 's' : '') + ', ' + L.length + ' letters.' : easyWhy,
        distinctive: distinctive ? 'Distinctive: not made only of words that describe the goods.' :
          'Only descriptive words. The Trade Marks Registry can refuse a mark that just describes the kind or quality of the goods (Trade Marks Act, 1999, section 9). Rivals can use the same words.',
        clear: clear ? (L.indexOf('kalrav') >= 0 ? 'Clear: it carries the company\u2019s own name (a corporate or family brand).' : 'Clear: no existing mark on our list within one letter.') :
          'Too close to ' + near + '. Expect a legal notice.'
      }
    };
  }

  // ------------------------------------------------------------------ 6.7 to 6.11 one year
  // game: { idea, tests, seized, builds: [b1..b4], changes: [0,c2,c3,c4], name: {np, narrow, distinctFail, clearFail},
  //         rename: {np, narrow, distinctFail} | null, bulk: 'A'|'D'|null, pl: 'A'|'D'|null,
  //         items: [{x, bt}], fade: {orig: 'K'|'H'|'D'|'R', items: {X1: 'K', ...}} }
  // pulse: { C: [C1..C8], B: [B1..B8] } typed by the team (null for years not yet typed).
  function leadFeature(idea, b) {
    var best = null, bs = -1;
    FKEYS.forEach(function (f, i) {
      if (!has(b.f, f)) return;
      var sc = (FEAT[f].fit[0] + FEAT[f].fit[1]) * REL[idea][i];
      if (sc > bs) { bs = sc; best = f; }
    });
    return best;
  }
  function nameFor(game, t) {
    if (t >= 3 && game.rename) return game.rename;
    return game.name;
  }
  function effServices(game, b, t) {
    var s = b.s.slice();
    if (t >= 7 && game.fade && game.fade.orig === 'H') s = has(s, 'S1') ? ['S1'] : [];
    return s;
  }
  function shoppingTrip(game, b, s, t, st, np) {
    var i = game.idea;
    var aw = AW[i][t - 1] + (i === 'HA' && (has(s, 'S6') || has(s, 'S9')) ? 20 : 0);
    var cmp = CMP[i][st] + (b.q === 'Q3' ? 1 : 0) - (b.q === 'Q1' ? 0.5 : 0) - (b.n === 'N4' ? 0.5 : 0);
    var plOn = game.pl === 'A' && (t === 5 || t === 6);
    var ins = 4 + 4 * np + (b.d === 'D4' ? 12 : 0) + (b.q === 'Q3' ? 8 : 0) + (has(s, 'S4') ? 6 : 0) + (has(s, 'S3') ? 4 : 0) - (plOn ? 10 : 0);
    ins = Math.min(60, ins);
    var cls = aw < 40 ? 'Unsought' : ins >= 35 ? 'Specialty' : cmp >= 2.5 ? 'Shopping' : 'Convenience';
    var match = cls === 'Convenience' ? (b.q === 'Q1' || b.n === 'N4') :
      cls === 'Shopping' ? (has(s, 'S2') || has(s, 'S6')) :
      cls === 'Specialty' ? (b.d === 'D4' && (has(s, 'S3') || has(s, 'S4'))) :
      (has(s, 'S6') || has(s, 'S9'));
    return { aw: aw, cmp: Math.round(cmp * 10) / 10, ins: ins, cls: cls, match: match };
  }
  function bulkUb(game) {
    var b2 = game.builds[1], pc = priceCost(game.idea, b2), base = pc.u - (b2.n ? PACK[b2.n].cost : 0);
    return game.idea === 'KH' ? Math.round(0.55 * base) : base;
  }

  function year(game, pulse, t) {
    var i = game.idea, a = Math.ceil(t / 2), b = game.builds[a - 1];
    var C = pulse.C[t - 1], B = pulse.B[t - 1], Cp = t === 1 ? C0[i] : pulse.C[t - 2];
    var st = stageOf(C, Cp, B), w = W[st];
    var pc = priceCost(i, b), nm = nameFor(game, t), np = nm.np;
    var s = effServices(game, b, t);
    var harvested = t >= 7 && game.fade && game.fade.orig === 'H';
    var dropped = t >= 7 && game.fade && game.fade.orig === 'D';
    var revived = t >= 7 && game.fade && game.fade.orig === 'R';
    // rings
    var kind = coreKind(i, b.core), core = CORE_FIT[kind];
    var actual = QUAL[b.q].fit.slice();
    var lead = null, cloneK = 1, events = [];
    if (t >= 3) { lead = leadFeature(i, game.builds[1]); }
    b.f.forEach(function (f) {
      var v = mul(FEAT[f].fit, REL[i][FKEYS.indexOf(f)]);
      if (t >= 3 && lead === f) { cloneK = kind === 'B' ? 0.75 : 0.5; v = mul(v, cloneK); }
      actual = add(actual, v);
    });
    if (b.f.length > 1) actual = add(actual, [0, 0, -(b.f.length - 1)]);
    var dv = DES[b.d].fit; if (b.d === 'D3' && i === 'RA') dv = mul(dv, 2);
    actual = add(actual, dv);
    if (b.n) actual = add(actual, PACK[b.n].fit);
    actual = add(actual, [0, np, 0]);
    if (t >= 3 && nm.distinctFail) actual = add(actual, [0, -1, 0]);
    var aug = [0, 0, 0];
    s.forEach(function (k) {
      var v = SERV[k].fit;
      if (k === 'S7') v = pc.p >= 1500 ? [1, 2, 0] : [0, 0, 0];
      if (k === 'S9' && i === 'HA') v = [2, 6, 4];
      aug = add(aug, v);
    });
    if (harvested) aug = add(aug, [0, -3, 0]);
    var fit = add(add(core, actual), aug);
    var base = dot(w, fit);
    var trip = shoppingTrip(game, b, s, t, st, np);
    var cb = trip.match ? 3 : 0;
    var A = Math.max(1, base) + cb;
    var share = A / (A + 10 * B);
    var U = C * REACH[st][b.q] * share;
    if (trip.cls === 'Unsought' && !has(s, 'S6') && !has(s, 'S9')) U *= 0.3;
    if (t === 1 && game.seized) U = 0;
    if (revived) U *= t === 7 ? 1 + (REVIVE[i] - 1) / 2 : REVIVE[i];
    var Upre = U;
    if (dropped) U = 0;
    var plOn = game.pl === 'A' && (t === 5 || t === 6);
    if (plOn) { U *= 0.85; Upre *= 0.85; }
    // rings bar
    var rc = dot(w, core), ra = dot(w, actual), rg = dot(w, aug);
    var pos = Math.max(0, rc) + Math.max(0, ra) + Math.max(0, rg);
    var rings = { core: pos > 0 ? Math.round(100 * Math.max(0, rc) / pos) : 0, actual: pos > 0 ? Math.round(100 * Math.max(0, ra) / pos) : 0,
      aug: pos > 0 ? Math.round(100 * Math.max(0, rg) / pos) : 0, coreNegative: rc < 0, raw: [rc, ra, rg] };
    // money
    var F = 0; if (!dropped) s.forEach(function (k) { F += SERV[k].cost; });
    var contrib = U * pc.m / 100;
    var X = 0, xs = [];
    if (t === 1) { X += 50 + 5 * (game.tests || 0); xs.push(['Development cost', 50]); if (game.tests) xs.push(['Concept tests', 5 * game.tests]); }
    if ((t === 3 || t === 5 || t === 7) && game.changes[a - 1]) { X += 15 * game.changes[a - 1]; xs.push(['Tile changes', 15 * game.changes[a - 1]]); }
    if (t === 3 && game.name.clearFail) { X += 25; xs.push(['Legal notice over the name', 25]); }
    var mixItems = (t >= 5 && game.items) ? game.items : [];
    if (t === 5) mixItems.forEach(function (it) { if (ITEMS[it.x].line) { var c = LAUNCH[it.bt || 'U']; if (c) { X += c; xs.push(['Brand launch: ' + BT_NAME[it.bt], c]); } } });
    if (t === 7 && game.fade) {
      if (game.fade.orig === 'R') { X += 40; xs.push(['Revive', 40]); }
      var nd = (game.fade.orig === 'D' ? 1 : 0);
      mixItems.forEach(function (it) { if (game.fade.items && game.fade.items[it.x] === 'D') nd++; });
      if (nd) { X += 5 * nd; xs.push(['Clearing stock of dropped items', 5 * nd]); }
    }
    // bulk
    var K = 0;
    if ((t === 3 || t === 4) && game.bulk === 'A') {
      var bk = BULK[i], ub = bulkUb(game), withS10 = has(game.builds[1].s, 'S10');
      if (withS10) { K = bk.units * (bk.price - ub) / 100; events.push('Bulk order: ' + bk.units + ' thousand units at Rs ' + bk.price + ' earned Rs ' + fmt(K) + ' lakh.'); }
      else if (t === 3) { K = bk.units * 0.5 * (bk.price - ub) / 100 - 25; events.push('Bulk order without set-up and training: half the units came back and the buyer charged a Rs 25 lakh penalty.'); }
      else { K = 0; events.push('Bulk order cancelled: the buyer needed set-up and training you did not give.'); }
    }
    // private label
    var L = 0;
    if (plOn) { L = PLU[i] * (0.7 * pc.p - pc.u) / 100; events.push('Private label: ' + PLU[i] + ' thousand units under the marketplace\u2019s name ' + (L >= 0 ? 'earned' : 'lost') + ' Rs ' + fmt(Math.abs(L)) + ' lakh. Your own units fell by 15% and fewer buyers asked for your brand by name.'); }
    // items and cannibalisation
    var Ix = 0, itemRows = [], canSum = 0, itemUnits = 0;
    mixItems.forEach(function (it) {
      var d = ITEMS[it.x], fd = (t >= 7 && game.fade && game.fade.items) ? (game.fade.items[it.x] || 'K') : 'K';
      if (fd === 'D') { itemRows.push({ x: it.x, units: 0, profit: 0, fade: 'D' }); return; }
      if (!d.line && dropped) { itemRows.push({ x: it.x, units: 0, profit: 0, fade: 'stopped' }); return; }
      var stretch = 1;
      if (d.line) {
        var narrow = nm.narrow, none = d.rel === 'none', bt = it.bt || 'U';
        if (bt === 'U') stretch = (narrow ? 0.6 : 1) * (none ? 0.7 : 1);
        else if (bt === 'S') stretch = (narrow ? 0.8 : 1) * (none ? 0.85 : 1);
        else stretch = t === 5 ? 0.8 : 1;
      }
      var hv = fd === 'H';
      var Ux = (d.line && dropped ? Upre : U) * d.e[st] * stretch * (hv ? 0.8 : 1);
      var pr = Ux * pc.m * d.mult / 100 - d.fixed * (hv ? 0.5 : 1);
      Ix += pr; itemUnits += Ux; canSum += d.can;
      itemRows.push({ x: it.x, units: Ux, profit: pr, fade: fd, stretch: stretch });
    });
    var c = Math.min(0.4, canSum), Cx = U * c * pc.m / 100;
    var profit = contrib - F - X + K + L + Ix - Cx;
    var own = U * (1 - c);
    return {
      t: t, act: a, stage: st, C: C, B: B, g: C / Cp - 1, p: pc.p, u: pc.u, m: pc.m, F: F, X: X, xs: xs, K: K, L: L, Ix: Ix, Cx: Cx, c: c,
      U: U, own: own, ownBrand: own + itemUnits, share: share, base: base, A: A, cb: cb, fit: fit, rings: rings, trip: trip,
      contrib: contrib, profit: profit, items: itemRows, lead: lead, cloneK: cloneK, coreKind: kind, events: events, dropped: dropped
    };
  }
  function fmt(x) { return (Math.round(x * 10) / 10).toFixed(1); }

  // Run all years for which Pulse rows are present (in order).
  function run(game, pulse, upto) {
    var out = [], life = 0;
    for (var t = 1; t <= (upto || 8); t++) {
      if (pulse.C[t - 1] == null || pulse.B[t - 1] == null) break;
      var r = year(game, pulse, t); life += r.profit; r.lifetime = life; out.push(r);
    }
    return out;
  }

  // 6.12 life shape and zone
  function shapeOf(s) {
    var n = s.length, i, j, k;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (s[j] <= 0.9 * s[i]) for (k = j + 1; k < n; k++) if (s[k] >= 1.1 * s[j]) return 'Scalloped (cycle and recycle)';
    var peak = 0; for (i = 1; i < n; i++) if (s[i] > s[peak]) peak = i;
    var last = s[n - 1];
    if (peak <= 3 && last < 0.3 * s[peak]) return 'Fad';
    if (peak === 7 && n === 8 && s[0] < 0.25 * s[peak]) return 'Late bloomer';
    if (peak <= 1 && last < 0.9 * s[peak]) return 'Slow fade';
    if (n >= 8) {
      var mean = (s[5] + s[6] + s[7]) / 3;
      if ([s[5], s[6], s[7]].every(function (v) { return Math.abs(v - mean) <= 0.15 * mean; })) return 'Classic (growth, then a long plateau)';
    }
    return 'Irregular (no textbook shape)';
  }
  function shortShape(sh) { return sh.split(' (')[0]; }
  function lifeOf(game, years) {
    var dropped = game.fade && game.fade.orig === 'D';
    var s = years.map(function (r) { return r.ownBrand; });
    var used = dropped ? s.slice(0, 6) : s;
    var shape = shapeOf(used) + (dropped ? ', retired in Year 7' : '');
    var zone = dropped ? 'Museum' : (function () { var g8 = s[7] / s[6] - 1; return g8 >= 0.15 ? 'Growth' : g8 >= -0.05 ? 'Maturity' : 'Decline'; })();
    var life = 0; years.forEach(function (r) { life += r.profit; });
    return { units: s, shape: shape, zone: zone, lifetime: life };
  }

  // Mix counts (T-9c)
  function mixCounts(game) {
    var items = (game.items || []).map(function (it) { return it.x; });
    var lines = items.filter(function (x) { return ITEMS[x].line; });
    var b = game.builds[2] || game.builds[1];
    var width = 1 + lines.length, length = 1 + (has(items, 'X1') ? 1 : 0) + (has(items, 'X2') ? 1 : 0) + lines.length;
    var depth = (b && b.d === 'D2' ? 3 : 1) + (has(items, 'X3') ? 3 : 0) + (has(items, 'X4') ? 1 : 0);
    var share = lines.filter(function (x) { return x === 'X5' || x === 'X6'; }).length;
    return { width: width, length: length, depth: depth, consistency: share + ' of ' + lines.length + ' new lines share plant and shops' };
  }

  // ------------------------------------------------------------------ 6.13 random draw and restore code
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function inspectionDraw(yyyymmdd, T, extra) {
    var r = mulberry32((yyyymmdd * 100 + T + (extra || 0)) >>> 0), a = [];
    for (var i = 1; i <= T; i++) a.push(i);
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(r() * (j + 1)); var tmp = a[j]; a[j] = a[k]; a[k] = tmp; }
    return a.slice(0, Math.ceil(T / 4)).sort(function (x, y) { return x - y; });
  }

  var B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  function BitW() { this.bits = []; }
  BitW.prototype.put = function (v, n) { for (var i = n - 1; i >= 0; i--) this.bits.push((v >> i) & 1); };
  function BitR(bits) { this.bits = bits; this.p = 0; }
  BitR.prototype.get = function (n) { var v = 0; for (var i = 0; i < n; i++) v = (v << 1) | (this.bits[this.p++] || 0); return v; };
  // Brand names travel in the restore code as Crockford base32 of their UTF-8 bytes, with one check character,
  // so the code can be copied by hand and typed in any case (phone keyboards often switch to capitals).
  function utf8(str) { return unescape(encodeURIComponent(str)); }
  function nameEnc(str) {
    var bytes = utf8(str || ''), bits = [], out = '', i, k, sum = 0;
    for (i = 0; i < bytes.length; i++) for (k = 7; k >= 0; k--) bits.push((bytes.charCodeAt(i) >> k) & 1);
    while (bits.length % 5) bits.push(0);
    for (i = 0; i < bits.length; i += 5) { var v = 0; for (k = 0; k < 5; k++) v = (v << 1) | bits[i + k]; out += B32.charAt(v); }
    for (i = 0; i < out.length; i++) sum = (sum * 7 + B32.indexOf(out.charAt(i)) + 1) % 32;
    out += B32.charAt(sum);
    return out.replace(/(.{4})(?=.)/g, '$1-');
  }
  function nameDec(s) {
    var c = norm32(s), body = c.slice(0, -1), sum = 0, bits = [], i, k, bytes = '';
    if (!c) return '';
    for (i = 0; i < body.length; i++) { var ix = B32.indexOf(body.charAt(i)); if (ix < 0) throw new Error('bad'); sum = (sum * 7 + ix + 1) % 32; for (k = 4; k >= 0; k--) bits.push((ix >> k) & 1); }
    if (B32.charAt(sum) !== c.slice(-1)) throw new Error('bad');
    for (i = 0; i + 8 <= bits.length; i += 8) { var v = 0; for (k = 0; k < 8; k++) v = (v << 1) | bits[i + k]; bytes += String.fromCharCode(v); }
    return decodeURIComponent(escape(bytes));
  }
  function norm32(s) { return String(s || '').toUpperCase().replace(/[-\s]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V'); }
  var FADE_V = { K: 0, H: 1, D: 2, R: 3 }, FADE_K = ['K', 'H', 'D', 'R'];
  var BT_V = { U: 1, S: 2, N: 3 }, BT_K = [null, 'U', 'S', 'N'];
  var DEC_V = { A: 1, D: 2 }, DEC_K = [null, 'A', 'D'];
  // st: bench state (see bench.html). Packs, in this order: version, phase, team, idea, tests, the act builds saved so far,
  // name flags, seized, inspected, bulk, private label, items with brand types, fade, the renamed brand's flags.
  // Then "." + the brand name in checked base32 (+ "." + the new name after a legal notice).
  function encodeState(st) {
    var w = new BitW(), a, j;
    w.put(1, 4); w.put(st.phase || 0, 5); w.put(st.team || 0, 5); w.put(IDEAS.indexOf(st.idea) + 1, 3); w.put(st.tests || 0, 2);
    var nb = 0; for (a = 0; a < 4; a++) if (st.builds && st.builds[a]) nb = a + 1;
    w.put(nb, 3);
    for (a = 0; a < nb; a++) {
      var b = st.builds[a] || st.builds[a - 1];
      w.put(b.core ? +b.core.charAt(1) : 0, 2); w.put(b.q ? +b.q.charAt(1) : 0, 2); w.put(b.d ? +b.d.charAt(1) - 1 : 0, 2);
      w.put(b.n ? +b.n.charAt(1) - 1 : 0, 2);
      var fm = 0; b.f.forEach(function (f) { fm |= 1 << (+f.charAt(1) - 1); }); w.put(fm, 8);
      var sm = 0; b.s.forEach(function (s) { sm |= 1 << (+s.slice(1) - 1); }); w.put(sm, 10);
      w.put((st.changes && st.changes[a]) || 0, 2);
    }
    var nm = st.name || {};
    w.put((nm.np || 0) | (nm.narrow ? 4 : 0) | (nm.distinctFail ? 8 : 0) | (nm.clearFail ? 16 : 0) | (st.rename ? 32 : 0) | (nm.saved ? 64 : 0) | (st.packSaved ? 128 : 0), 8);
    w.put(st.seized ? 1 : 0, 1); w.put(st.inspected ? 1 : 0, 1);
    w.put(DEC_V[st.bulk] || 0, 2); w.put(DEC_V[st.pl] || 0, 2);
    var items = st.items || [];
    w.put(st.mixSaved ? 1 : 0, 1);
    if (st.mixSaved) {
      var im = 0, bts = 0;
      items.forEach(function (it) { var n = +it.x.charAt(1); im |= 1 << (n - 1); if (n >= 5) bts |= (BT_V[it.bt] || 1) << ((n - 5) * 2); });
      w.put(im, 8); w.put(bts, 8);
    }
    w.put(st.fade ? 1 : 0, 1);
    if (st.fade) {
      var order = items.map(function (it) { return it.x; }).sort();
      w.put(FADE_V[st.fade.orig || 'K'], 2);
      for (j = 0; j < 4; j++) w.put(FADE_V[(st.fade.items || {})[order[j]] || 'K'], 2);
    }
    if (st.rename) w.put(st.rename.np | (st.rename.narrow ? 4 : 0) | (st.rename.distinctFail ? 8 : 0), 4);
    while (w.bits.length % 5) w.bits.push(0);
    var out = '';
    for (var i = 0; i < w.bits.length; i += 5) { var v = 0; for (var k = 0; k < 5; k++) v = (v << 1) | w.bits[i + k]; out += B32.charAt(v); }
    var sum = 0; for (var c2 = 0; c2 < out.length; c2++) sum = (sum * 7 + B32.indexOf(out.charAt(c2)) + 1) % 32;
    out += B32.charAt(sum);
    var grouped = out.replace(/(.{4})(?=.)/g, '$1-');
    return 'SL-' + grouped + '.' + nameEnc(st.brand || '') + (st.rename ? '.' + nameEnc(st.rename.name || '') : '');
  }
  function decodeState(code) {
    try {
      var c = String(code || '').replace(/\s+/g, ''); if (c.slice(0, 3).toUpperCase() !== 'SL-') return null;
      var parts = c.slice(3).split('.'), body = norm32(parts[0]);
      if (body.length < 5) return null;
      var chk = body.slice(-1), core = body.slice(0, -1), sum = 0, q, a, j;
      for (q = 0; q < core.length; q++) { var ix = B32.indexOf(core.charAt(q)); if (ix < 0) return null; sum = (sum * 7 + ix + 1) % 32; }
      if (B32.charAt(sum) !== chk) return null;
      var bits = [];
      for (var i = 0; i < core.length; i++) { var v = B32.indexOf(core.charAt(i)); for (var k = 4; k >= 0; k--) bits.push((v >> k) & 1); }
      var r = new BitR(bits);
      if (r.get(4) !== 1) return null;
      var st = { phase: r.get(5), team: r.get(5), idea: IDEAS[r.get(3) - 1] || null, tests: r.get(2), builds: [null, null, null, null], changes: [0, 0, 0, 0] };
      var nb = r.get(3);
      for (a = 0; a < nb; a++) {
        var core2 = r.get(2), qq = r.get(2), dd = r.get(2), nn = r.get(2), fm = r.get(8), sm = r.get(10), ch = r.get(2);
        var f = [], s = [];
        for (var x = 0; x < 8; x++) if (fm & (1 << x)) f.push('F' + (x + 1));
        for (var y = 0; y < 10; y++) if (sm & (1 << y)) s.push('S' + (y + 1));
        st.builds[a] = { core: core2 ? 'C' + core2 : null, q: qq ? 'Q' + qq : null, d: 'D' + (dd + 1), n: 'N' + (nn + 1), f: f, s: s };
        st.changes[a] = ch;
      }
      var nbt = r.get(8);
      st.name = { np: nbt & 3, narrow: !!(nbt & 4), distinctFail: !!(nbt & 8), clearFail: !!(nbt & 16), saved: !!(nbt & 64) };
      var renamed = !!(nbt & 32); st.packSaved = !!(nbt & 128);
      st.seized = !!r.get(1); st.inspected = !!r.get(1);
      st.bulk = DEC_K[r.get(2)]; st.pl = DEC_K[r.get(2)];
      st.items = []; st.mixSaved = !!r.get(1);
      if (st.mixSaved) {
        var im = r.get(8), bts = r.get(8);
        for (var z = 0; z < 8; z++) if (im & (1 << z)) { var it = { x: 'X' + (z + 1) }; if (z >= 4) it.bt = BT_K[(bts >> ((z - 4) * 2)) & 3] || 'U'; st.items.push(it); }
      }
      st.fade = null;
      if (r.get(1)) {
        st.fade = { orig: FADE_K[r.get(2)], items: {} };
        var order = st.items.map(function (it) { return it.x; }).sort();
        for (j = 0; j < 4; j++) { var fv = FADE_K[r.get(2)]; if (order[j]) st.fade.items[order[j]] = fv; }
      }
      st.brand = parts[1] ? nameDec(parts[1]) : '';
      st.rename = null;
      if (renamed) { var rb = r.get(4); st.rename = { name: parts[2] ? nameDec(parts[2]) : '', np: rb & 3, narrow: !!(rb & 4), distinctFail: !!(rb & 8) }; }
      if (!st.packSaved) st.builds.forEach(function (b) { if (b) b.n = null; });
      return st;
    } catch (e) { return null; }
  }

  G.SL = {
    IDEAS: IDEAS, IDEA_NAMES: IDEA_NAMES, GENERIC: GENERIC, C0: C0, STAGES: STAGES, STAGE_NAME: STAGE_NAME, W: W, REACH: REACH,
    PB: PB, UB: UB, QUAL: QUAL, FEAT: FEAT, FKEYS: FKEYS, REL: REL, DES: DES, PACK: PACK, SERV: SERV, SKEYS: SKEYS,
    CORE_FIT: CORE_FIT, CORE_KIND_NAME: CORE_KIND_NAME, AW: AW, CMP: CMP, CLASSES: CLASSES, BULK: BULK, IND_CLASS: IND_CLASS, IND_WHY: IND_WHY,
    PLU: PLU, REVIVE: REVIVE, ITEMS: ITEMS, XKEYS: XKEYS, ITEM_NAMES: ITEM_NAMES, LAUNCH: LAUNCH, BT_NAME: BT_NAME, DESC: DESC, MARKS: MARKS,
    coreKind: coreKind, stageOf: stageOf, checkDigit: checkDigit, priceCost: priceCost, analysis: analysis, liveTotals: liveTotals,
    validate: validate, countChanges: countChanges, nameDesk: nameDesk, lev: lev, leadFeature: leadFeature, year: year, run: run,
    shapeOf: shapeOf, shortShape: shortShape, lifeOf: lifeOf, mixCounts: mixCounts, mulberry32: mulberry32, inspectionDraw: inspectionDraw,
    encodeState: encodeState, decodeState: decodeState, bulkUb: bulkUb, fmt: fmt
  };
})(typeof window !== 'undefined' ? window : globalThis);
