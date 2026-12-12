/* SIM-012 Fingerprints (solo mode): content, keys, dealing, rotation and scoring.
   Keys are public by design: the solo has no server, and none of its content overlaps
   the classroom game's key. Every invented figure is illustrative; event facts are real
   and dated (sources on fingerprints-sources.html).
   The arithmetic matches the design scripts exactly: mulberry32, FNV-1a 32-bit,
   Fisher-Yates from the top, and Python's round-half-to-even. */
(function (root) {
  'use strict';

  // ---------- generators ----------
  function mulberry32(a) {
    a = a >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function shuffle(a, r) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Python round(x): half to even on exact ties.
  function pyRound(x) {
    var f = Math.floor(x), d = x - f;
    if (d < 0.5) return f;
    if (d > 0.5) return f + 1;
    return f % 2 === 0 ? f : f + 1;
  }
  // Python round(x, 1). No double is an exact tie at one decimal, so toFixed agrees.
  function pyRound1(x) { var v = Number(x.toFixed(1)); return v === 0 ? 0 : v; }

  // ---------- Desk 1: Lineup ----------
  var ROWS1 = [
    { id: 'R1', label: 'Gross margin, % of sales', dec: 0 },
    { id: 'R2', label: 'Advertising and promotion, % of sales', dec: 1 },
    { id: 'R3', label: 'Research and development, % of sales', dec: 1 },
    { id: 'R4', label: 'Receivable days (how long customers take to pay)', dec: 0 },
    { id: 'R5', label: 'Inventory days', dec: 0 },
    { id: 'R6', label: 'Net fixed assets, % of sales', dec: 0 },
    { id: 'R7', label: 'Top 5 customers, % of sales', dec: 0 },
    { id: 'R8', label: 'Return on capital employed, % (5-year average)', dec: 0 }];
  var FORCES1 = ['Entry barriers', 'Buyer power', 'Supplier power', 'Substitutes', 'Rivalry', 'None: business model'];
  var PROFILES = {
    SUG: { name: 'Sugar mills', base: [22, 0.3, 0.1, 20, 150, 60, 25, 8], tells: { R1: ['min', 'Supplier power'], R5: ['max', 'None: business model'] },
      reason: 'The government fixes what mills must pay farmers for cane, so the main input’s price is set for them. (Cane is crushed in a few months and sugar is sold all year, so stock piles up: a business-model mark, credited like jewellery’s.)' },
    PNT: { name: 'Decorative paints', base: [42, 4.5, 0.6, 20, 70, 25, 3, 32], tells: { R2: ['max', 'Entry barriers'], R8: ['max', 'Entry barriers'] },
      reason: 'Brand spending and a dealer network keep entrants small, so returns stay high.' },
    PHA: { name: 'Branded generic medicines', base: [62, 3.0, 7.0, 60, 120, 35, 8, 18], tells: { R3: ['max', 'Entry barriers'], R1: ['max', 'Entry barriers'] },
      reason: 'Approvals, plant inspections and doctors’ trust in a brand keep entrants out.' },
    GAR: { name: 'Garment exporters', base: [35, 0.2, 0.2, 75, 90, 30, 60, 11], tells: { R7: ['max', 'Buyer power'] },
      reason: 'A few global retailers buy most of the output and can move orders to another country.' },
    STL: { name: 'Integrated steel', base: [40, 0.3, 0.2, 25, 80, 110, 15, 9], tells: { R6: ['max', 'Rivalry'] },
      reason: 'Huge fixed plant must run full, so firms cut prices to fill it.' },
    JEW: { name: 'Jewellery retail', base: [14, 2.5, 0.0, 5, 300, 6, 1, 14], tells: { R5: ['max', 'None: business model'], R1: ['min', 'Rivalry'] },
      reason: 'Gold sits on the shelf as stock; thin margins come from many sellers of the same metal.' },
    TOW: { name: 'Telecom towers', base: [55, 0.1, 0.0, 70, 2, 140, 95, 12], tells: { R7: ['max', 'Buyer power'] },
      reason: 'Three mobile operators rent almost every tower, and they negotiate hard.' },
    QCM: { name: 'Quick-commerce apps', base: [30, 9.0, 1.5, 5, 12, 15, 0.5, -25], tells: { R8: ['min', 'Rivalry'], R2: ['max', 'Rivalry'] },
      reason: 'Well-funded rivals buy customers with discounts, so returns are negative.' },
    CIG: { name: 'Cigarettes', base: [60, 0.5, 0.3, 8, 150, 20, 2, 45], tells: { R8: ['max', 'Entry barriers'] },
      reason: 'Licences, a ban on foreign investment in manufacturing and limits on advertising freeze the industry.' },
    EPC: { name: 'Road and building contractors (EPC)', base: [30, 0.1, 0.1, 160, 40, 12, 45, 13], tells: { R4: ['max', 'Buyer power'] },
      reason: 'The client, often a government body, pays when it chooses.' },
    SPI: { name: 'Spirits makers', base: [45, 1.5, 0.2, 110, 100, 20, 35, 15], tells: { R4: ['max', 'Buyer power'] },
      reason: 'In many states a single state corporation buys all liquor and pays late.' },
    AUT: { name: 'Auto components', base: [40, 0.2, 1.5, 60, 50, 40, 65, 14], tells: { R7: ['max', 'Buyer power'] },
      reason: 'A few carmakers buy most of the parts and set the price.' }
  };
  var LINEUPS = {
    L1: ['SUG', 'PNT', 'GAR', 'STL', 'PHA'], L2: ['JEW', 'TOW', 'QCM', 'CIG', 'EPC'], L3: ['SPI', 'STL', 'PHA', 'GAR', 'QCM'],
    L4: ['CIG', 'AUT', 'SUG', 'EPC', 'PNT'], L5: ['JEW', 'SPI', 'TOW', 'PHA', 'PNT'], L6: ['QCM', 'CIG', 'AUT', 'SUG', 'STL']
  };
  var COLS = ['A', 'B', 'C', 'D', 'E'];

  // ---------- Desk 2: Shift ----------
  var FORCES2 = ['Entry barriers', 'Buyer power', 'Supplier power', 'Substitutes', 'Rivalry', 'None'];
  var PESTEL = [['P', 'P Political'], ['E', 'E Economic'], ['S', 'S Social'], ['T', 'T Technological'], ['En', 'En Environmental'], ['L', 'L Legal'], ['Industry event', 'Industry event (not PESTEL)']];
  var EVENTS = {
    E1: { text: 'Steel. On 21 April 2025 India imposed a provisional 12% safeguard duty on certain flat steel imports, for 200 days.',
      rows: [['imports', 'Imports, % of Indian demand', 9, 6], ['gm', 'Gross margin %', 38, 41], ['nfa', 'Net fixed assets, % of sales', 110, 108], ['top5', 'Top 5 customers, % of sales', 15, 15]],
      keyRow: 'imports', accRow: ['gm'], keyForce: 'Rivalry', accForce: ['Entry barriers'], pestel: ['P', 'L'],
      keyText: 'Imports; Rivalry; P or L', reason: 'Cheap imports were rivals in the home market. The duty pushed them out, so domestic mills could hold prices.' },
    E2: { text: 'Garments. From 27 August 2025 the United States charged a total tariff of 50% on most goods from India.',
      rows: [['gm', 'Gross margin %', 35, 30], ['us', 'US share of exports %', 35, 27], ['recv', 'Receivable days', 75, 82], ['top5', 'Top 5 customers, % of sales', 60, 61]],
      keyRow: 'us', accRow: ['gm'], keyForce: 'Buyer power', accForce: ['Rivalry'], pestel: ['P', 'E'],
      keyText: 'US share of exports; Buyer power; P or E', reason: 'US retailers could buy from countries without the tariff, so they moved orders away and pushed Indian exporters to absorb part of it on the rest.' },
    E3: { text: 'Quick commerce. Flipkart launched Flipkart Minutes in August 2024, and Amazon launched Amazon Now in Bengaluru in June 2025.',
      rows: [['disc', 'Discounts and marketing, % of sales', 9, 13], ['roce', 'ROCE %', -25, -34], ['inv', 'Inventory days', 12, 13], ['top5', 'Top 5 customers, % of sales', 0.5, 0.5]],
      keyRow: 'disc', accRow: ['roce'], keyForce: 'Rivalry', accForce: ['Entry barriers'], pestel: ['Industry event'],
      keyText: 'Discounts and marketing; Rivalry; Industry event', reason: 'Two deep-pocketed entrants meant more spending to win the same customers.' },
    E4: { text: 'Medicines. In March 2024 the government notified the Uniform Code for Pharmaceutical Marketing Practices 2024, restricting gifts, travel and hospitality for doctors.',
      rows: [['promo', 'Promotion, gifts and conferences, % of sales', 6, 4.5], ['reps', 'Medical representatives per Rs 100 crore of sales', 30, 32], ['gm', 'Gross margin %', 62, 62], ['roce', 'ROCE %', 18, 19]],
      keyRow: 'promo', accRow: ['reps'], keyForce: 'Entry barriers', accForce: ['Rivalry'], pestel: ['L', 'P'],
      keyText: 'Promotion, gifts and conferences; Entry barriers; L or P', reason: 'Lavish promotion was a moat only large firms could afford. The code narrowed what money could buy with doctors.' },
    E5: { text: 'Jewellery. From 16 June 2021 hallmarking of gold jewellery became mandatory in 256 districts.',
      rows: [['org', 'Organised players’ share of the market %', 30, 38], ['gm', 'Gross margin %', 14, 15], ['inv', 'Inventory days', 300, 290]],
      keyRow: 'org', accRow: ['gm'], keyForce: 'Entry barriers', accForce: ['Rivalry'], pestel: ['L', 'P'],
      keyText: 'Organised share; Entry barriers; L or P', reason: 'Certifying purity raised the cost of staying in business for small unorganised jewellers, so organised chains gained share.' },
    E6: { text: 'Sugar. India reached 20% ethanol blending in petrol (E20) in 2025, and mills turned more cane and molasses into ethanol.',
      rows: [['eth', 'Ethanol, % of revenue', 10, 22], ['inv', 'Inventory days', 150, 115], ['gm', 'Gross margin %', 22, 25], ['top5', 'Top 5 customers, % of sales', 25, 38]],
      keyRow: 'inv', accRow: ['eth'], keyForce: 'Rivalry', accForce: ['Buyer power'], pestel: ['P', 'E'],
      keyText: 'Inventory days; Rivalry (eases); P or E', reason: 'Less surplus sugar meant less dumping of stock to raise cash. (The new buyers, the oil marketing companies, buy ethanol at set prices, which is why Buyer power earns a point.)' }
  };

  // ---------- Desk 3: Gap ----------
  var ROWS3 = ['Inbound', 'Operations', 'Outbound', 'Marketing and sales', 'Service', 'Support'];
  var ROWS3_LABEL = { 'Inbound': 'Inbound (inputs and their logistics)', 'Operations': 'Operations', 'Outbound': 'Outbound (distribution)', 'Marketing and sales': 'Marketing and sales', 'Service': 'Service', 'Support': 'Support (technology, people, systems)' };
  var SOURCES = ['Resource', 'Capability', 'Core competence', 'Luck'];
  var PAIRS = {
    G1: { industry: 'Steel', unit: 'Rs per tonne', round: 100, price: [52000, 52000], rows: [[22000, 28500], [9000, 8800], [2200, 2000], [600, 700], [200, 200], [3000, 2900]],
      facts: ['The stronger firm mines its own iron ore from a lease next to its plant. The lease ends in two years and will then be auctioned to the highest bidder.', 'The stronger firm’s blast furnace is two years newer.', 'The stronger firm spends more on advertising its brand.'],
      keyRow: 'Inbound', accRow: [], source: 'Resource', lasts: false, reason: 'A lease is a resource; when it is auctioned, anyone can bid for the ore.' },
    G2: { industry: 'Decorative paint', unit: 'Rs per litre', round: 1, price: [310, 310], rows: [[150, 150], [25, 26], [18, 30], [28, 30], [6, 8], [12, 12]],
      facts: ['The stronger firm runs demand forecasting, production planning and delivery to 70,000 dealers on one system it has refined over 20 years, so dealers hold little stock and trucks run full.', 'The stronger firm pays its dealers a higher commission.', 'The stronger firm buys its main pigment in larger lots.'],
      keyRow: 'Outbound', accRow: [], source: 'Core competence', lasts: true, reason: 'A linked system across forecasting, production and distribution, refined for 20 years: rivals cannot buy both ends.' },
    G3: { industry: 'Generic medicine', unit: 'Rs per pack', round: 1, price: [120, 120], rows: [[40, 40], [22, 34], [8, 8], [18, 17], [2, 2], [10, 12]],
      facts: ['The stronger firm’s plants have passed eight US FDA inspections in a row without a warning letter, so batches are rarely rejected or reworked.', 'The stronger firm pays its chemists less.', 'The stronger firm has a larger sales force.'],
      keyRow: 'Operations', accRow: [], source: 'Capability', lasts: true, reason: 'A practised quality routine in one activity. It is hard to copy quickly, but it does not link activities or open new markets, so it is a capability rather than a core competence.' },
    G4: { industry: 'Sugar', unit: 'Rs per quintal', round: 10, price: [3900, 3900], rows: [[2900, 3250], [350, 340], [60, 60], [20, 20], [0, 0], [150, 150]],
      facts: ['The stronger firm’s cane area had about 30% more rain than normal this season, so cane yields and sugar recovery were high.', 'The stronger firm installed a new boiler last year.', 'The stronger firm sells more of its output as ethanol.'],
      keyRow: 'Inbound', accRow: [], source: 'Luck', lasts: false, reason: 'Rain is not something the firm does. Next season the gap may reverse.' },
    G5: { industry: 'Highway construction', unit: 'Rs lakh per lane-km', round: 5, price: [1200, 1200], rows: [[520, 530], [300, 380], [40, 45], [10, 10], [30, 30], [60, 65]],
      facts: ['The stronger firm bought 200 modern paving machines in 2019, when prices were low; the weaker firm hires older machines.', 'The stronger firm’s engineers have more years of experience on average.', 'The stronger firm’s current projects are in flatter states.'],
      keyRow: 'Operations', accRow: [], source: 'Resource', lasts: false, reason: 'Machines can be bought by any rival with money.' },
    G6: { industry: 'Auto component', unit: 'Rs per part', round: 5, price: [1050, 1000], rows: [[420, 430], [260, 270], [30, 45], [15, 20], [10, 25], [90, 60]],
      facts: ['The stronger firm’s engineers design parts together with carmakers in its own tool room, a practice built over 15 years and now used to design parts for electric scooters.', 'The stronger firm’s plant is closer to a port.', 'The stronger firm pays lower wages.'],
      keyRow: 'Support', accRow: ['Service'], source: 'Core competence', lasts: true, reason: 'Co-design links technology, operations and service, earns a price premium and opens a new market (electric scooters): Prahalad and Hamel’s three tests.' }
  };

  // ---------- Desk 4: Place ----------
  var ROWS4 = [
    { id: 'C1', label: 'Rent, Rs per sq ft per month' }, { id: 'C2', label: 'Wage, Rs per month' },
    { id: 'C3', label: 'Specialised suppliers within 20 km' }, { id: 'C4', label: 'Days to get a broken machine part repaired' },
    { id: 'C5', label: 'Trained workers within 20 km' }, { id: 'C6', label: 'Direct rivals within 20 km' },
    { id: 'C7', label: 'Share of sales to demanding buyers (strict specifications, tests every batch), %' }];
  var CORNERS = ['Factor conditions', 'Demand conditions', 'Related and supporting industries', 'Firm strategy, structure and rivalry', 'Government', 'Chance'];
  var CASES = {
    D1: { industry: 'Sports goods', rows: [[45, 30], [14000, 11000], [1200, 15], [2, 9], [12000, 6000], [25, 12], [55, 40]], outcome: ['Days from order to shipment', 35, 70],
      keyRow: 'C3', accRow: 'C4', corner: 'Related and supporting industries', reason: 'Leather, willow and rubber suppliers and stitching job-workers next door let an order move from raw material to carton in half the time.' },
    D2: { industry: 'Hand-knotted carpets', rows: [[60, 35], [18000, 13000], [300, 2], [3, 6], [50000, 1000], [30, 8], [50, 40]], outcome: ['Share of output in the top quality grade, %', 40, 18],
      keyRow: 'C5', accRow: 'C3', corner: 'Factor conditions', reason: 'Top grades need weavers who learnt the knots over years, and the cluster has trained them for generations. Suppliers matter, but they do not tie the knots.' },
    D3: { industry: 'Steel kitchenware', rows: [[25, 15], [15000, 12000], [400, 20], [2, 7], [20000, 2500], [700, 3], [35, 30]], outcome: ['New designs launched per year', 120, 25],
      keyRow: 'C6', accRow: 'C3', corner: 'Firm strategy, structure and rivalry', reason: 'With 700 rivals on the same roads, a new design is copied in weeks, so every unit must keep launching.' },
    D4: { industry: 'Farm pumps', rows: [[30, 20], [16000, 12000], [60, 30], [2, 5], [8000, 3000], [120, 4], [75, 10]], outcome: ['Warranty returns per 100 pumps', 2, 7],
      keyRow: 'C7', accRow: 'C6', corner: 'Demand conditions', reason: 'Buyers who test every pump force makers to fix faults before they ship.' },
    D5: { industry: 'Hand tools', rows: [[35, 22], [13000, 10500], [300, 60], [1, 10], [15000, 5000], [50, 12], [30, 25]], outcome: ['Days to fill an order for a new model', 20, 55],
      keyRow: 'C4', accRow: 'C3', corner: 'Related and supporting industries', reason: 'Machine shops that fix a broken press in a day let a new range start in weeks.' },
    D6: { industry: 'Brassware', rows: [[28, 18], [12000, 9500], [200, 40], [2, 6], [25000, 300], [60, 10], [80, 5]], outcome: ['Price per piece, Rs', 900, 450],
      keyRow: 'C7', accRow: 'C5', corner: 'Demand conditions', reason: 'Export buyers with strict specifications pay double, and their demands taught the cluster to meet them.' }
  };

  // ---------- dealing ----------
  var POOLS = { lineups: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'], events: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'], pairs: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'], cases: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'] };
  var POOL_ORDER = ['lineups', 'events', 'pairs', 'cases'];
  var PER_FILE = { lineups: 1, events: 2, pairs: 1, cases: 1 };
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function newCode(rand) {
    var b = new Uint8Array(6);
    if (rand) rand(b); else (root.crypto || root.msCrypto).getRandomValues(b);
    var s = 'FP-';
    for (var i = 0; i < 6; i++) s += ALPHA[b[i] & 31];
    return s;
  }
  // The phone's dealing order: each pool shuffled once with a generator seeded from the code.
  function firstOrder(code) {
    var r = mulberry32(fnv1a(code)), o = {};
    POOL_ORDER.forEach(function (p) { o[p] = shuffle(POOLS[p].slice(), r); });
    return o;
  }
  // A used-up pool is reshuffled for its next cycle. The first file of the new cycle never repeats
  // an item from the last file of the cycle before: those items move just past the first file's share.
  function cycleOrder(code, pool, cycle, first) {
    var ord = shuffle(POOLS[pool].slice(), mulberry32(fnv1a(code + ':' + pool + ':' + cycle)));
    if (cycle < 2) return ord;
    var prev = cycle === 2 ? (first && first[pool]) || firstOrder(code)[pool] : cycleOrder(code, pool, cycle - 1, first);
    var n = PER_FILE[pool], last = prev.slice(-n);
    var keep = ord.filter(function (x) { return last.indexOf(x) < 0; }), moved = ord.filter(function (x) { return last.indexOf(x) >= 0; });
    return keep.slice(0, n).concat(moved, keep.slice(n));
  }
  function fileSeed(code, fileNo, cycle) { return fnv1a(code + ':' + fileNo + ':' + cycle); }

  // Which items the next file takes, given how many files were dealt before it.
  // Returns {lineupId, eventIds, pairId, caseId, cycle (lineups cycle), cycles, order}.
  function nextItems(rec) {
    var used = rec.attempts.length, out = { cycles: {}, order: {} };
    POOL_ORDER.forEach(function (p) {
      var n = PER_FILE[p], perCycle = POOLS[p].length / n, cyc = Math.floor(used / perCycle) + 1, idx = (used % perCycle) * n;
      var ord = cyc === 1 ? rec.order[p] : cycleOrder(rec.code, p, cyc, rec.order);
      out.cycles[p] = cyc; out.order[p] = ord;
      out[p] = ord.slice(idx, idx + n);
    });
    return { lineupId: out.lineups[0], eventIds: out.events, pairId: out.pairs[0], caseId: out.cases[0], cycle: out.cycles.lineups, cycles: out.cycles, orders: out.order };
  }

  // Everything a file shows, rebuilt from its seed and items (never trusted from storage).
  function build(seed, lineupId, eventIds, pairId, caseId) {
    seed = seed >>> 0;
    var f = { seed: seed, lineupId: lineupId, pairId: pairId, caseId: caseId };
    // Desk 1 jitter, in lineup profile order then rows R1 to R8.
    var r = mulberry32(seed), vals = {};
    LINEUPS[lineupId].forEach(function (p) {
      vals[p] = PROFILES[p].base.map(function (b, i) {
        var u = r() * 0.16 - 0.08, v = b * (1 + u);
        return ROWS1[i].dec ? pyRound1(v) : pyRound(v);
      });
    });
    f.colOrder = shuffle(LINEUPS[lineupId].slice(), mulberry32((seed ^ 0x9E3779B9) >>> 0));
    f.vals = vals;
    f.names = LINEUPS[lineupId].slice().sort(function (a, b) { return PROFILES[a].name < PROFILES[b].name ? -1 : 1; });
    // Desk 3 labels and fact order; then the order of the two events.
    var g = mulberry32((seed ^ 0x85EBCA6B) >>> 0);
    f.strongLabel = g() < 0.5 ? 'X' : 'Y';
    f.factOrder = shuffle([0, 1, 2], g);
    f.eventIds = eventIds.slice();
    if (g() < 0.5) f.eventIds.reverse();
    // Rotation generator: (a) Desk 3 scale, (b) Desk 4 jitter and row order, (c) Desk 2 row order.
    var q = mulberry32((seed ^ 0x27D4EB2D) >>> 0);
    var k = 0.90 + 0.01 * Math.floor(q() * 21);
    f.k = Number(k.toFixed(2));
    var P = PAIRS[pairId], u3 = P.round;
    function rk(v) { return pyRound(v * k / u3) * u3; }
    var price = [rk(P.price[0]), rk(P.price[1])], rows3 = P.rows.map(function (x) { return [rk(x[0]), rk(x[1])]; });
    var margin = [price[0], price[1]];
    rows3.forEach(function (x) { margin[0] -= x[0]; margin[1] -= x[1]; });
    f.gap = { price: price, rows: rows3, margin: margin };
    var C = CASES[caseId], jit = [];
    for (var i = 0; i < 7; i++) { var a = q() * 0.16 - 0.08, b = q() * 0.16 - 0.08; jit.push([a, b]); }
    f.place = C.rows.map(function (x, i) { return [r4(i, x[0] * (1 + jit[i][0])), r4(i, x[1] * (1 + jit[i][1]))]; });
    f.d4RowOrder = shuffle([0, 1, 2, 3, 4, 5, 6], q).map(function (i) { return ROWS4[i].id; });
    f.d2RowOrder = {};
    f.eventIds.forEach(function (e) { f.d2RowOrder[e] = shuffle(EVENTS[e].rows.map(function (x) { return x[0]; }), q); });
    return f;
  }
  function r4(i, v) {
    if (i === 1) return pyRound(v / 100) * 100;
    if (i === 2 || i === 4 || i === 5) {
      if (v >= 1000) return pyRound(v / 100) * 100;
      return v >= 100 ? pyRound(v / 10) * 10 : Math.max(1, pyRound(v));
    }
    if (i === 3) return Math.max(1, pyRound(v));
    return pyRound(v);
  }

  // ---------- scoring ----------
  function d1Value(f, p, row) { return f.vals[p][+row.slice(1) - 1]; }
  // A tell is credited when the row is keyed for the column's true industry and is the strict extreme of its row.
  function tellCredited(f, p, row) {
    var t = PROFILES[p].tells[row]; if (!t) return false;
    var mine = d1Value(f, p, row);
    return LINEUPS[f.lineupId].every(function (q) {
      if (q === p) return true; var o = d1Value(f, q, row);
      return t[0] === 'max' ? mine > o : mine < o;
    });
  }
  function creditedTells(f, p) { return Object.keys(PROFILES[p].tells).filter(function (row) { return tellCredited(f, p, row); }); }
  function scoreD1(f, ans) {
    var tot = 0, cols = [];
    f.colOrder.forEach(function (p, i) {
      var a = (ans || [])[i] || {}, s = 0, ind = a.named === p, tc = !!a.row && tellCredited(f, p, a.row);
      var fr = tc && PROFILES[p].tells[a.row][1] === a.force;
      s = (ind ? 2 : 0) + (tc ? 2 : 0) + (fr ? 1 : 0);
      cols.push({ col: COLS[i], p: p, industry: ind, tell: tc, force: fr, points: s }); tot += s;
    });
    return { total: tot, cols: cols };
  }
  function scoreEvent(e, a) {
    var E = EVENTS[e]; a = a || {};
    var row = a.row === E.keyRow ? 2 : E.accRow.indexOf(a.row) >= 0 ? 1 : 0;
    var force = a.force === E.keyForce ? 2 : E.accForce.indexOf(a.force) >= 0 ? 1 : 0;
    var pe = E.pestel.indexOf(a.pestel) >= 0 ? 1 : 0;
    return { row: row, force: force, pestel: pe, points: row + force + pe };
  }
  function scoreD2(f, ans) {
    var ev = f.eventIds.map(function (e) {
      var a = (ans || []).filter(function (x) { return x && x.event === e; })[0];
      return scoreEvent(e, a);
    });
    return { total: ev.reduce(function (s, x) { return s + x.points; }, 0), events: ev };
  }
  function scoreD3(f, a) {
    var P = PAIRS[f.pairId]; a = a || {};
    var row = a.row === P.keyRow ? 3 : P.accRow.indexOf(a.row) >= 0 ? 1 : 0;
    var fact = a.fact === 0 ? 2 : 0, src = a.source === P.source ? 3 : 0, lasts = (a.lasts === true || a.lasts === false) && a.lasts === P.lasts ? 2 : 0;
    return { row: row, fact: fact, source: src, lasts: lasts, total: row + fact + src + lasts };
  }
  function scoreD4(f, a) {
    var C = CASES[f.caseId]; a = a || {};
    var row = a.row === C.keyRow ? 3 : a.row === C.accRow ? 1 : 0, corner = a.corner === C.corner ? 2 : 0;
    return { row: row, corner: corner, total: row + corner };
  }
  function scoreFile(f, ans) {
    ans = ans || {};
    var d1 = scoreD1(f, ans.d1), d2 = scoreD2(f, ans.d2), d3 = scoreD3(f, ans.d3), d4 = scoreD4(f, ans.d4);
    return { d1: d1.total, d2: d2.total, d3: d3.total, d4: d4.total, total: d1.total + d2.total + d3.total + d4.total, detail: { d1: d1, d2: d2, d3: d3, d4: d4 } };
  }
  function complete(f, ans) {
    ans = ans || {};
    var c = { d1: false, d2: false, d3: false, d4: false };
    c.d1 = !!ans.d1 && f.colOrder.every(function (p, i) { var a = ans.d1[i]; return a && a.named && a.row && a.force; });
    c.d2 = !!ans.d2 && f.eventIds.every(function (e) { return ans.d2.some(function (a) { return a && a.event === e && a.row && a.force && a.pestel; }); });
    c.d3 = !!ans.d3 && !!ans.d3.row && ans.d3.fact != null && !!ans.d3.source && (ans.d3.lasts === true || ans.d3.lasts === false);
    c.d4 = !!ans.d4 && !!ans.d4.row && !!ans.d4.corner;
    c.all = c.d1 && c.d2 && c.d3 && c.d4;
    return c;
  }

  // ---------- record ----------
  var MAX = { d1: 25, d2: 10, d3: 10, d4: 5 };
  function attemptFile(a) { return build(a.seed, a.lineupId, a.eventIdsDealt || a.eventIds, a.pairId, a.caseId); }
  // Recompute every score from the answers against the key; best and track record from the attempts.
  function recompute(rec) {
    (rec.attempts || []).forEach(function (a) {
      if (a.status === 'signed') { var s = scoreFile(attemptFile(a), a.answers); a.score = { d1: s.d1, d2: s.d2, d3: s.d3, d4: s.d4, total: s.total }; }
      else if (a.status === 'withdrawn') a.score = { d1: 0, d2: 0, d3: 0, d4: 0, total: 0 };
      else delete a.score;
    });
    var done = rec.attempts.filter(function (a) { return a.status === 'signed' || a.status === 'withdrawn'; });
    var last = done.slice(-3);
    rec.trackRecord = last.length ? pyRound1(last.reduce(function (s, a) { return s + a.score.total; }, 0) / last.length) : null;
    var signed = rec.attempts.filter(function (a) { return a.status === 'signed'; });
    rec.best = signed.length ? Math.max.apply(null, signed.map(function (a) { return a.score.total; })) : null;
    var acc = {};
    ['d1', 'd2', 'd3', 'd4'].forEach(function (d) {
      acc[d] = last.length ? pyRound(100 * last.reduce(function (s, a) { return s + a.score[d]; }, 0) / (MAX[d] * last.length)) : null;
    });
    rec.accuracy = acc;
    return rec;
  }
  function emptyRecord(code, nowIso) {
    return { v: 1, code: code, createdAt: nowIso || '', order: firstOrder(code), cycle: { lineups: 1, events: 1, pairs: 1, cases: 1 }, attempts: [], best: null, trackRecord: null };
  }
  // Deal the next file. opts.seed and opts.items override (test mode only).
  function deal(rec, nowIso, opts) {
    opts = opts || {};
    var it = nextItems(rec), fileNo = rec.attempts.length + 1;
    var items = { lineupId: opts.lineupId || it.lineupId, eventIds: opts.eventIds || it.eventIds, pairId: opts.pairId || it.pairId, caseId: opts.caseId || it.caseId };
    var seed = opts.seed != null ? opts.seed >>> 0 : fileSeed(rec.code, fileNo, it.cycle);
    var f = build(seed, items.lineupId, items.eventIds, items.pairId, items.caseId);
    var a = { fileNo: fileNo, seed: seed, dealtAt: nowIso || '', lineupId: items.lineupId, colOrder: f.colOrder, eventIds: f.eventIds, eventIdsDealt: items.eventIds,
      pairId: items.pairId, strongLabel: f.strongLabel, factOrder: f.factOrder, caseId: items.caseId, k: f.k, d4RowOrder: f.d4RowOrder,
      answers: { d1: [null, null, null, null, null], d2: [], d3: {}, d4: {} }, status: 'open' };
    rec.cycle = it.cycles;
    return a;
  }

  // ---------- backup ----------
  function b64uEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function check9973(s) { var n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i); return n % 9973; }
  function backupLine(rec) { var b = b64uEncode(JSON.stringify(rec)); return 'FPR1:' + b + '.' + check9973(b); }
  // Accepts a backup line or the downloaded JSON. Returns {ok, rec} or {ok:false, msg}.
  var DAMAGED = 'This record is incomplete. Copy it again from the original phone.';
  function readBackup(text, pageV) {
    text = String(text || '').trim();
    var obj = null;
    if (/^FPR1:/.test(text)) {
      var body = text.slice(5).replace(/\s+/g, ''), dot = body.lastIndexOf('.');
      if (dot < 0) return { ok: false, msg: DAMAGED };
      var b = body.slice(0, dot), ck = body.slice(dot + 1);
      if (!/^\d+$/.test(ck) || check9973(b) !== +ck) return { ok: false, msg: DAMAGED };
      try { obj = JSON.parse(b64uDecode(b)); } catch (e) { return { ok: false, msg: DAMAGED }; }
    } else if (text.charAt(0) === '{') {
      try { obj = JSON.parse(text); } catch (e) { return { ok: false, msg: DAMAGED }; }
    } else return { ok: false, msg: DAMAGED };
    return validate(obj, pageV);
  }
  function validate(obj, pageV) {
    pageV = pageV || 1;
    if (!obj || typeof obj !== 'object' || typeof obj.code !== 'string' || !Array.isArray(obj.attempts)) return { ok: false, msg: DAMAGED };
    if ((obj.v || 0) > pageV) return { ok: false, msg: 'This record was made by a newer page. Update and try again.' };
    // Upgrade field by field; unknown fields are kept.
    if (!obj.order || !POOL_ORDER.every(function (p) { return Array.isArray(obj.order[p]) && obj.order[p].length === POOLS[p].length; })) obj.order = firstOrder(obj.code);
    if (!obj.cycle) obj.cycle = { lineups: 1, events: 1, pairs: 1, cases: 1 };
    var okA = obj.attempts.every(function (a) {
      return a && LINEUPS[a.lineupId] && PAIRS[a.pairId] && CASES[a.caseId] && Array.isArray(a.eventIds) && a.eventIds.length === 2 &&
        a.eventIds.every(function (e) { return EVENTS[e]; }) && typeof a.seed === 'number' && /^(open|signed|withdrawn)$/.test(a.status);
    });
    if (!okA) return { ok: false, msg: DAMAGED };
    obj.attempts.forEach(function (a) { if (!a.answers) a.answers = { d1: [], d2: [], d3: {}, d4: {} }; });
    var open = obj.attempts.filter(function (a) { return a.status === 'open'; });
    if (open.length > 1) open.slice(0, -1).forEach(function (a) { a.status = 'withdrawn'; });
    obj.v = pageV;
    return { ok: true, rec: recompute(obj) };
  }

  root.FP = {
    mulberry32: mulberry32, fnv1a: fnv1a, shuffle: shuffle, pyRound: pyRound, pyRound1: pyRound1,
    ROWS1: ROWS1, FORCES1: FORCES1, PROFILES: PROFILES, LINEUPS: LINEUPS, COLS: COLS,
    FORCES2: FORCES2, PESTEL: PESTEL, EVENTS: EVENTS, ROWS3: ROWS3, ROWS3_LABEL: ROWS3_LABEL, SOURCES: SOURCES, PAIRS: PAIRS,
    ROWS4: ROWS4, CORNERS: CORNERS, CASES: CASES, POOLS: POOLS, MAX: MAX,
    newCode: newCode, firstOrder: firstOrder, cycleOrder: cycleOrder, fileSeed: fileSeed, nextItems: nextItems, build: build,
    tellCredited: tellCredited, creditedTells: creditedTells, scoreFile: scoreFile, scoreEvent: scoreEvent, complete: complete,
    attemptFile: attemptFile, recompute: recompute, emptyRecord: emptyRecord, deal: deal,
    backupLine: backupLine, readBackup: readBackup, validate: validate, b64uEncode: b64uEncode, check9973: check9973
  };
})(typeof window !== 'undefined' ? window : globalThis);
