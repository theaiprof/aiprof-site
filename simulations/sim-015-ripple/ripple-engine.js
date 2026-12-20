/* SIM-015 Ripple: public engine for the class game (projector screens and printables).
   Holds the public card table, hands, Inside notes, layouts and phase timings, plus the functions that turn the
   teacher's call-out entries into the force tally, the Decoded year and the Season fit.
   The secret half (philosophy codes, season truths, fit table, ripple diagram, the Winter surprise) is NOT here:
   it lives in the facilitator pack that the teacher loads from the laptop with a file picker.
   No network, no storage in this file. MIT licence. */
(function (root) {
  'use strict';

  var FIRMS = [
    { n: 1, name: 'Dhavalam' }, { n: 2, name: 'Payonidhi' }, { n: 3, name: 'Shwetrang' },
    { n: 4, name: 'Gorasvi' }, { n: 5, name: 'Dadhivan' }
  ];

  var FORCES = ['D', 'E', 'N', 'T', 'L', 'C'];
  var FORCE_NAME = { D: 'Demographic', E: 'Economic', N: 'Natural', T: 'Technological', L: 'Political-legal', C: 'Socio-cultural' };

  var PHILS = ['P', 'Q', 'S', 'M', 'W'];
  var PHIL_NAME = { P: 'Production', Q: 'Product', S: 'Selling', M: 'Marketing', W: 'Societal' };
  var PHIL_LINE = {
    P: 'make it cheap and available',
    Q: 'make the best product',
    S: 'push what we have',
    M: 'find the need and meet it better than rivals, profitably',
    W: 'meet the need in a way that is good for society in the long run'
  };

  var TRACKS = ['CO', 'SU', 'IN', 'CU', 'PU'];
  var TRACK_NAME = { CO: 'Company', SU: 'Suppliers', IN: 'Intermediaries', CU: 'Customers', PU: 'Publics' };

  var ACTORS = {
    A1: { name: 'Kshipra Valley Milk Producers\u2019 Collective', short: 'Milk collective', type: 'Suppliers', track: 'SU' },
    A2: { name: 'The kirana network', short: 'Kiranas', type: 'Intermediaries (resellers)', track: 'IN' },
    A3: { name: 'Nimisha app and the refrigerated transporters', short: 'App and transport', type: 'Intermediaries (reseller app, physical distribution)', track: 'IN' },
    A4: { name: 'Families of Indore', short: 'Families', type: 'Customers (consumer market)', track: 'CU' },
    A5: { name: 'Young singles and students', short: 'Young singles', type: 'Customers (new segment)', track: 'CU' },
    A6: { name: 'Sweet shops, cafes and hostel messes', short: 'Business buyers', type: 'Customers (business market)', track: 'CU' },
    A7: { name: 'Media and citizens', short: 'Media and citizens', type: 'Publics', track: 'PU' },
    A8: { name: 'Money and government', short: 'Money and government', type: 'Publics', track: 'PU' },
    A1b: { name: 'Feed and packaging suppliers', short: 'Feed and packaging', type: 'Suppliers', track: 'SU' },
    A3b: { name: 'Refrigerated transporters', short: 'Transporters', type: 'Intermediaries (physical distribution)', track: 'IN' },
    A7b: { name: 'Citizens and residents', short: 'Citizens', type: 'Publics', track: 'PU' }
  };

  // Actor teams by layout (S04). Each team: label shown on the room map, the actor codes it plays, its wall.
  var LAYOUTS = {
    30: { firms: 3, teams: [
      { label: 'Suppliers', codes: ['A1'], wall: 'door' },
      { label: 'Intermediaries', codes: ['A2', 'A3'], wall: 'side' },
      { label: 'Customers', codes: ['A4', 'A5', 'A6'], wall: 'back' },
      { label: 'Publics', codes: ['A7', 'A8'], wall: 'front' }] },
    60: { firms: 4, teams: [
      { label: 'Milk collective', codes: ['A1'], wall: 'door' },
      { label: 'Kiranas', codes: ['A2'], wall: 'side' },
      { label: 'App and transport', codes: ['A3'], wall: 'side' },
      { label: 'Families', codes: ['A4'], wall: 'back' },
      { label: 'Young singles', codes: ['A5'], wall: 'back' },
      { label: 'Business buyers', codes: ['A6'], wall: 'back' },
      { label: 'Media and citizens', codes: ['A7'], wall: 'front' },
      { label: 'Money and government', codes: ['A8'], wall: 'front' }] },
    90: { firms: 5, teams: [
      { label: 'Milk collective', codes: ['A1'], wall: 'door' },
      { label: 'Feed and packaging', codes: ['A1b'], wall: 'door' },
      { label: 'Kiranas', codes: ['A2'], wall: 'side' },
      { label: 'Nimisha app', codes: ['A3'], wall: 'side' },
      { label: 'Transporters', codes: ['A3b'], wall: 'side' },
      { label: 'Families', codes: ['A4'], wall: 'back' },
      { label: 'Young singles', codes: ['A5'], wall: 'back' },
      { label: 'Business buyers', codes: ['A6'], wall: 'back' },
      { label: 'Media', codes: ['A7'], wall: 'front' },
      { label: 'Citizens', codes: ['A7b'], wall: 'front' },
      { label: 'Money and government', codes: ['A8'], wall: 'front' }] }
  };

  var SEASONS = [
    { id: 1, name: 'Summer', months: 'March to June', tag: 'The lean milk season.' },
    { id: 2, name: 'Monsoon', months: 'July to October', tag: 'The rains.' },
    { id: 3, name: 'Winter', months: 'November to February', tag: 'The flush season, with Diwali.' }
  ];

  // Phase timings in seconds (S06 6.12). Order: open, ripples, answer, callout, breaking, clips, truth.
  var PHASES = ['Open', 'Ripples', 'Answer', 'Call-out', 'BREAKING', 'Clips', 'Truth'];
  var TIMINGS = {
    1: { open: 150, ripples: 90, answer: 240, callout: 120, breaking: 0, clips: 60, truth: 120 },
    2: { open: 120, ripples: 60, answer: 210, callout: 120, breaking: 0, clips: 60, truth: 90 },
    3: { open: 120, ripples: 60, answer: 210, callout: 120, breaking: 60, clips: 60, truth: 90 }
  };
  var SELF_LABEL_SECONDS = 60;
  function timings(season, layout) {
    var t = TIMINGS[season], o = {};
    Object.keys(t).forEach(function (k) { o[k] = t[k]; });
    if (+layout === 90) { o.clips = 90; o.truth = t.truth - 30; }
    return o;
  }
  function seasonTotal(season, layout) {
    var t = timings(season, layout), s = 0;
    Object.keys(t).forEach(function (k) { s += t[k]; });
    return s;
  }

  // The public card table (S06 6.3 public fields; texts from S08 8.5). No philosophy code here.
  // tgt: actor codes in order; the card goes to the first, the rest hear it at the call-out.
  var CARDS = [
    { id: 'S1-1', no: 1, title: 'Long runs', text: 'Run the plant in two shifts on 1-litre pouches only. Fewer pack sizes, lower cost per litre.', mix: 'Product range and process', line: 'Goods', to: 'Company (keep it)', tgt: ['CO'], icons: ['MILK'] },
    { id: 'S1-2', no: 2, title: 'Farmer pledge', text: 'Pay farmers Rs 2 more per litre and pay weekly, if they pledge their milk to us for a full year.', mix: 'Terms with suppliers', line: 'Firm-wide', to: 'Milk producers (A1)', tgt: ['A1'], icons: [] },
    { id: 'S1-3', no: 3, title: 'Small packs', text: 'Launch 200 ml chilled lassi and 100 g dahi cups for shops near hostels and coaching centres.', mix: 'Product, pack size', line: 'Goods', to: 'Young singles (A5); the kiranas hear it', tgt: ['A5', 'A2'], icons: ['MILK', 'SHELF'] },
    { id: 'S1-4', no: 4, title: 'Royal lassi', text: 'Launch our finest mango-kesar lassi in a glass bottle at Rs 60. The best recipe in Indore.', mix: 'Product', line: 'Goods', to: 'Families (A4)', tgt: ['A4'], icons: [] },
    { id: 'S1-5', no: 5, title: 'Trade push', text: 'Give kiranas 5% extra margin and a bonus for every crate of 1-litre pouches sold above target.', mix: 'Trade margin and place', line: 'Goods', to: 'Kirana network (A2)', tgt: ['A2'], icons: ['SHELF'] },
    { id: 'S1-6', no: 6, title: 'City jingle', text: 'A radio jingle and auto-rickshaw banners all over the city: "Indore\u2019s coolest dahi".', mix: 'Promotion, advertising', line: 'Goods', to: 'Families (A4); all customers hear it', tgt: ['A4', 'A5', 'A6'], icons: [] },
    { id: 'S1-7', no: 7, title: 'Early rounds', text: 'Doorstep service: deliver between 5:30 and 7 am, give riders cold boxes and a heat allowance, and send an SMS when milk reaches the door.', mix: 'People, process, physical evidence', line: 'Service', to: 'Families (A4); the app and transporters hear it', tgt: ['A4', 'A3'], icons: [] },
    { id: 'S1-8', no: 8, title: 'Water wise', text: 'Fit a water-recycling unit to cut plant washing water by a quarter, and print one water-saving tip on every pouch.', mix: 'Process and promotion', line: 'Firm-wide', to: 'Media and citizens (A7); Money and government hear it', tgt: ['A7', 'A8'], icons: [] },

    { id: 'S2-1', no: 1, title: 'Price cut', text: 'Cut the 1-litre pouch price by Rs 2 for three months to hold volume.', mix: 'Price', line: 'Goods', to: 'Families (A4); all customers hear it', tgt: ['A4', 'A5', 'A6'], icons: [] },
    { id: 'S2-2', no: 2, title: 'Value pack', text: 'Launch a 450 ml pouch at Rs 30 and a 2-day dahi pack, sized for tight budgets.', mix: 'Product and price', line: 'Goods', to: 'Families (A4)', tgt: ['A4'], icons: ['MILK'] },
    { id: 'S2-3', no: 3, title: 'Two doors', text: 'List lassi and dahi cups on the 10-minute app, and give kiranas a "kirana-only" family pack so they do not lose out.', mix: 'Place, channels', line: 'Goods', to: 'Kirana network (A2); the app hears it', tgt: ['A2', 'A3'], icons: ['SHELF'] },
    { id: 'S2-4', no: 4, title: 'Fast line', text: 'Buy a high-speed packing line that cuts cost by Re 1 per litre.', mix: 'Process', line: 'Firm-wide', to: 'Company (keep it)', tgt: ['CO'], icons: [] },
    { id: 'S2-5', no: 5, title: 'Thick set', text: 'Reformulate our dahi: thicker set, imported culture, a new tub; price up by Rs 5.', mix: 'Product and price', line: 'Goods', to: 'Families (A4)', tgt: ['A4'], icons: [] },
    { id: 'S2-6', no: 6, title: 'Ten reps', text: 'Hire 10 sales reps to visit every kirana weekly and load extra stock before prices rise.', mix: 'Promotion, personal selling', line: 'Goods', to: 'Kirana network (A2)', tgt: ['A2'], icons: ['SHELF'] },
    { id: 'S2-7', no: 7, title: 'Smart subscription', text: 'Doorstep service: UPI autopay, pause any day on WhatsApp, rain covers on crates, and a live link to track your rider.', mix: 'Process and physical evidence', line: 'Service', to: 'Families (A4); young singles hear it', tgt: ['A4', 'A5'], icons: [] },
    { id: 'S2-8', no: 8, title: 'Rider deal', text: 'Give every delivery rider a raincoat, accident insurance and a fixed minimum monthly pay, and say so publicly.', mix: 'People', line: 'Service', to: 'Media and citizens (A7); Money and government hear it', tgt: ['A7', 'A8'], icons: [] },

    { id: 'S3-1', no: 1, title: 'Flat out', text: 'Turn all surplus milk into ghee and skim milk powder, and run the plant flat out.', mix: 'Process', line: 'Firm-wide', to: 'Company (keep it); farmers hear it', tgt: ['CO', 'A1'], icons: ['MILK'] },
    { id: 'S3-2', no: 2, title: 'Brass jar ghee', text: 'Launch premium desi-cow ghee in a brass jar at Rs 1,800 a litre. Our finest product ever.', mix: 'Product', line: 'Goods', to: 'Families (A4)', tgt: ['A4'], icons: ['MILK'] },
    { id: 'S3-3', no: 3, title: 'Diwali dhamaka', text: 'Buy 2 litres, get 200 g paneer free; push extra crates to every kirana.', mix: 'Sales promotion and place', line: 'Goods', to: 'Kirana network (A2); all customers hear it', tgt: ['A2', 'A4', 'A5', 'A6'], icons: ['MILK', 'SHELF'] },
    { id: 'S3-4', no: 4, title: 'Quiet shrink', text: 'Keep the dahi price the same by cutting the tub from 400 g to 370 g, without announcing it.', mix: 'Pack and price', line: 'Goods', to: 'Families (A4); all customers hear it', tgt: ['A4', 'A5', 'A6'], icons: [] },
    { id: 'S3-5', no: 5, title: 'Star night', text: 'Sponsor a Diwali star night with our logo everywhere, and hand Rs 1 lakh to a charity on stage.', mix: 'Promotion, event and publicity', line: 'Firm-wide', to: 'Media and citizens (A7)', tgt: ['A7'], icons: [] },
    { id: 'S3-6', no: 6, title: 'Protein cup', text: 'Launch high-protein, no-added-sugar dahi in 200 g cups, with the protein printed big on the label.', mix: 'Product and labelling', line: 'Goods', to: 'Young singles (A5); the app hears it', tgt: ['A5', 'A3'], icons: ['MILK'] },
    { id: 'S3-7', no: 7, title: 'Festive pre-orders', text: 'Doorstep service: WhatsApp pre-orders for festive paneer and khoa, fixed delivery slots, and a lab-test card in every box.', mix: 'Process and physical evidence', line: 'Service', to: 'Families (A4); sweet shops hear it', tgt: ['A4', 'A6'], icons: ['MILK'] },
    { id: 'S3-8', no: 8, title: 'Bottles back', text: 'Doorstep service: milk in returnable glass bottles with a Rs 20 deposit, and we collect used pouches at the door for recycling.', mix: 'Process and physical evidence', line: 'Service', to: 'Media and citizens (A7); families hear it', tgt: ['A7', 'A4'], icons: [] },
    { id: 'S3-9', no: 9, title: 'Honest price', text: 'Absorb the 5% GST on the 400 g dahi tub until Diwali, then raise the price with a clear "includes 5% GST" line on the tub and at shops.', mix: 'Price and labelling', line: 'Goods', to: 'Kirana network (A2); families hear it', tgt: ['A2', 'A4'], icons: [] }
  ];
  var BY_ID = {};
  CARDS.forEach(function (c) { BY_ID[c.id] = c; });
  function hand(season) { return CARDS.filter(function (c) { return c.id.charAt(1) === String(season); }); }
  function card(id) { return BY_ID[id] || null; }

  // Inside notes (S08 8.5), printed at the top of each hand sheet.
  var INSIDE = {
    1: { plant: 'Our old chiller struggles in this heat. We can run the plant at 85% at best.',
         accounts: 'Cash is tight until the monsoon.',
         rule: 'If you play both [MILK] cards (1 and 3): move Company -1. Otherwise, if you play card 1: move Company +1.' },
    2: { plant: 'Rain on the roads: our trucks arrive late twice a week.',
         accounts: 'Feed, diesel and film costs are up about 8%. If we cut our price, we lose money unless volume rises by a fifth.',
         rule: 'Card 1: move Company -1. Card 6: move Company -1. Card 4: move Company +1.' },
    3: { plant: 'Flush season. We receive about 20% more milk than we sell. Unsold milk is wasted.',
         accounts: 'From this month, packed and labelled dahi and lassi carry 5% GST. Loose dahi does not.',
         rule: 'If you play no [MILK] card this season: move Company -1.',
         note: 'The [MILK] limit does not apply in Winter.' }
  };

  // Company rule (S06 6.6): the change a firm makes to its own Company clip for the cards it played.
  function companyRule(season, ids) {
    var has = function (id) { return ids.indexOf(id) >= 0; };
    if (season === 1) {
      if (has('S1-1') && has('S1-3')) return -1;
      if (has('S1-1')) return 1;
      return 0;
    }
    if (season === 2) return (has('S2-1') ? -1 : 0) + (has('S2-6') ? -1 : 0) + (has('S2-4') ? 1 : 0);
    if (season === 3) {
      var milk = ids.some(function (id) { var c = BY_ID[id]; return c && c.icons.indexOf('MILK') >= 0; });
      return milk ? 0 : -1;
    }
    return 0;
  }

  // Limits at the start of season s, read from the mat at the end of the season before (S06 6.5).
  function limitsFor(nextSeason, mat) {
    var noMilk = mat.SU <= -2 && nextSeason !== 3;
    return { noMilk: noMilk, milkLifted: mat.SU <= -2 && nextSeason === 3, noShelf: mat.IN <= -2, oneCard: mat.CO <= -2 };
  }
  function clamp(v) { return Math.max(-6, Math.min(6, v)); }

  // ------------------------------------------------------------ call-out entries
  // entries[s][f] = { F: [force codes, at most 2], K: [card ids, at most cap], flags: {noMilk, noShelf, oneCard} }
  function blankEntry() { return { F: [], K: [], flags: { noMilk: false, noShelf: false, oneCard: false } }; }
  function cap(entry) { return entry && entry.flags && entry.flags.oneCard ? 1 : 2; }
  function tapForce(entry, x) {
    var i = entry.F.indexOf(x);
    if (i >= 0) entry.F.splice(i, 1);
    else { entry.F.push(x); while (entry.F.length > 2) entry.F.shift(); }
    return entry;
  }
  function tapCard(entry, id) {
    var i = entry.K.indexOf(id);
    if (i >= 0) entry.K.splice(i, 1);
    else { entry.K.push(id); while (entry.K.length > cap(entry)) entry.K.shift(); }
    return entry;
  }
  function setFlag(entry, flag, on) {
    entry.flags[flag] = !!on;
    if (flag === 'oneCard') while (entry.K.length > cap(entry)) entry.K.shift();
    return entry;
  }
  // Warnings (never blocks): a card with a barred icon entered for a firm that said it has that limit.
  function warnings(season, entry) {
    var out = [];
    (entry.K || []).forEach(function (id) {
      var c = BY_ID[id]; if (!c) return;
      if (entry.flags.noMilk && season !== 3 && c.icons.indexOf('MILK') >= 0) out.push('Check: this firm said no [MILK] cards, and card ' + c.no + ' needs milk.');
      if (entry.flags.noShelf && c.icons.indexOf('SHELF') >= 0) out.push('Check: this firm said no [SHELF] cards, and card ' + c.no + ' needs the shops.');
    });
    return out;
  }
  function getEntry(entries, s, f) { return (entries && entries[s] && entries[s][f]) || blankEntry(); }

  // Market news for season s: what each firm played in season s-1 (P-3, from Monsoon on).
  function marketNews(entries, s, nFirms) {
    if (s < 2) return [];
    var out = [];
    for (var f = 1; f <= nFirms; f++) {
      var e = getEntry(entries, s - 1, f);
      out.push({ firm: FIRMS[f - 1].name, titles: e.K.map(function (id) { return BY_ID[id] ? BY_ID[id].title : id; }) });
    }
    return out;
  }

  // ------------------------------------------------------------ facilitator pack (private) checks
  function validatePack(p) {
    if (!p || typeof p !== 'object') return 'This is not a Ripple facilitator file.';
    if (p.format !== 'ripple-facilitator-pack') return 'This is not a Ripple facilitator file. Choose ripple-facilitator-pack.json.';
    if (p.schemaVersion !== 1) return 'This facilitator file is schema version ' + p.schemaVersion + '. This page reads version 1.';
    if (!Array.isArray(p.seasons) || p.seasons.length !== 3) return 'Check failed: the file must hold 3 seasons.';
    var want = [8, 8, 9];
    for (var i = 0; i < 3; i++) {
      var se = p.seasons[i];
      if (!se || se.id !== i + 1) return 'Check failed: season ' + (i + 1) + ' is missing or out of order.';
      if (!Array.isArray(se.cards) || se.cards.length !== want[i]) return 'Check failed: season ' + (i + 1) + ' must hold ' + want[i] + ' cards.';
      var pub = hand(i + 1).map(function (c) { return c.id; }).sort().join(',');
      var priv = se.cards.map(function (c) { return c && c.id; }).sort().join(',');
      if (pub !== priv) return 'Check failed: the card ids in season ' + (i + 1) + ' do not match the public cards.';
      for (var j = 0; j < se.cards.length; j++) if (PHILS.indexOf(se.cards[j].phil) < 0) return 'Check failed: card ' + se.cards[j].id + ' has no valid philosophy code.';
      if (!Array.isArray(se.truth) || se.truth.length !== 2 || se.truth[0] === se.truth[1] ||
          FORCES.indexOf(se.truth[0]) < 0 || FORCES.indexOf(se.truth[1]) < 0) return 'Check failed: season ' + (i + 1) + ' needs two different true forces.';
      if (!se.fit || PHILS.some(function (x) { return [-1, 0, 1].indexOf(se.fit[x]) < 0; })) return 'Check failed: season ' + (i + 1) + ' has no valid fit table.';
      if (!Array.isArray(se.diagram)) return 'Check failed: season ' + (i + 1) + ' has no ripple diagram.';
    }
    if (!p.rumour || typeof p.rumour.headline !== 'string' || !BY_ID[p.rumour.shieldCard]) return 'Check failed: the Winter surprise section is missing.';
    return '';
  }
  function packIndex(p) { // card id -> phil
    var m = {};
    p.seasons.forEach(function (se) { se.cards.forEach(function (c) { m[c.id] = c.phil; }); });
    return m;
  }

  // ------------------------------------------------------------ projector outputs (S06 6.9)
  function forceTally(entries, s, nFirms) {
    var t = {}; FORCES.forEach(function (x) { t[x] = 0; });
    for (var f = 1; f <= nFirms; f++) getEntry(entries, s, f).F.forEach(function (x) { if (t[x] != null) t[x]++; });
    return t;
  }
  function hits(p, entries, f, s) {
    var tr = p.seasons[s - 1].truth;
    return getEntry(entries, s, f).F.filter(function (x) { return tr.indexOf(x) >= 0; }).length;
  }
  function seasonPlays(p, entries, s, nFirms) {
    var ph = packIndex(p), c = {}; PHILS.forEach(function (x) { c[x] = 0; });
    for (var f = 1; f <= nFirms; f++) getEntry(entries, s, f).K.forEach(function (id) { if (ph[id]) c[ph[id]]++; });
    return c;
  }
  function fitWord(v) { return v > 0 ? 'fitted' : v < 0 ? 'against the season' : 'neutral'; }
  function decodeYear(p, entries, f) {
    var ph = packIndex(p), chips = [], n = {}, fits = [], hitsTotal = 0;
    PHILS.forEach(function (x) { n[x] = 0; });
    for (var s = 1; s <= 3; s++) {
      var e = getEntry(entries, s, f), fit = 0;
      e.K.forEach(function (id) {
        var x = ph[id]; chips.push({ season: s, id: id, title: BY_ID[id].title, phil: x });
        n[x]++; fit += p.seasons[s - 1].fit[x];
      });
      fits.push({ season: s, sum: fit, word: fitWord(fit) });
      hitsTotal += hits(p, entries, f, s);
    }
    var max = 0; PHILS.forEach(function (x) { if (n[x] > max) max = n[x]; });
    var top = max > 0 ? PHILS.filter(function (x) { return n[x] === max; }) : [];
    var label = !top.length ? 'No cards entered' : top.length === 1 ? 'Ran mostly: ' + PHIL_NAME[top[0]] : 'Mixed: ' + top.map(function (x) { return PHIL_NAME[x]; }).join(', ');
    return { chips: chips, counts: n, dominant: top, label: label, fits: fits, hits: hitsTotal };
  }
  function selfLabelCheck(dominant, label) {
    if (!label) return '';
    return dominant.indexOf(label) >= 0 ? 'Matches' : 'Differs';
  }

  var api = {
    FIRMS: FIRMS, FORCES: FORCES, FORCE_NAME: FORCE_NAME, PHILS: PHILS, PHIL_NAME: PHIL_NAME, PHIL_LINE: PHIL_LINE,
    TRACKS: TRACKS, TRACK_NAME: TRACK_NAME, ACTORS: ACTORS, LAYOUTS: LAYOUTS, SEASONS: SEASONS, PHASES: PHASES,
    TIMINGS: TIMINGS, SELF_LABEL_SECONDS: SELF_LABEL_SECONDS, timings: timings, seasonTotal: seasonTotal,
    CARDS: CARDS, hand: hand, card: card, INSIDE: INSIDE, companyRule: companyRule, limitsFor: limitsFor, clamp: clamp,
    blankEntry: blankEntry, cap: cap, tapForce: tapForce, tapCard: tapCard, setFlag: setFlag, warnings: warnings, getEntry: getEntry,
    marketNews: marketNews, validatePack: validatePack, forceTally: forceTally, hits: hits, seasonPlays: seasonPlays,
    fitWord: fitWord, decodeYear: decodeYear, selfLabelCheck: selfLabelCheck
  };
  root.RIPPLE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
