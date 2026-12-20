/* SIM-018 Gate to Galli: builds the public printables for the class size chosen (spec S08 8.1 to 8.19).
   Nothing secret is here: buyer cards, situation cards and envelopes are in the private print pack. MIT licence. */
(function () {
  'use strict';
  var E = window.G2G, size = 60, BASE = 'https://aiprof.org.in/simulations/sim-018-gate-to-galli/';
  var FOOT = 'Gate to Galli. Everything here is invented and every number is illustrative.';
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function blank(w) { return '<span class="line" style="min-width:' + (w || 6) + 'em"></span>'; }
  function foot() { return '<p class="foot">' + FOOT + '</p>'; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var COUNTS = { // S04 print list
    30: { chD: 36, chK: 48, chT: 0, notes: [40, 150, 120], tickets: 40, credit: 6, boards: 3, tags: 2, sold: 16, trays: 1, tally: 1, logs: 5, results: 5, cases: 6, exit: 30, worksheets: 2 },
    60: { chD: 48, chK: 84, chT: 0, notes: [40, 150, 120], tickets: 80, credit: 12, boards: 4, tags: 4, sold: 24, trays: 3, tally: 3, logs: 8, results: 8, cases: 12, exit: 60, worksheets: 2 },
    90: { chD: 60, chK: 96, chT: 48, notes: [60, 225, 180], tickets: 120, credit: 18, boards: 5, tags: 6, sold: 36, trays: 4, tally: 4, logs: 11, results: 11, cases: 16, exit: 90, worksheets: 3 }
  };

  /* ---------- 8.1 role sheets ---------- */
  function band(t) {
    var T = E.TEAMS[t], url = BASE + 'ledger.html#team=' + t + '&size=' + size;
    var qr = window.QR ? window.QR.svg(url, { ecl: 'M', label: 'QR code for the ' + T.name + ' phone ledger' }) : '';
    var roles = T.kind === 'Shoppers' ? 'Roles: every member is a Shopper; one is also the Tally keeper.' : T.kind === 'Logistics and bank' ? 'Roles: Ticket clerk, Checkpost guard, two Tellers, Console clerk, Road keeper.' :
      'Roles: Owner (prices and deals, signs credit slips), Cashier (money and slips), Driver x2 (the only ones who carry lamps out of your zone, with a ticket), Bookkeeper (writes the Price Trail, keeps the Wave log), ' + (T.kind === 'Maker' ? 'Line hand' : 'Counter hand') + '.';
    var cash = T.kind === 'Shoppers' ? 'no cash' : T.kind === 'Logistics and bank' ? 'float only' : 'Rs ' + E.inr(E.C.startCash[t]);
    return '<div class="qrs">' + qr + '</div><p><b>' + esc(T.name) + ' (' + esc(T.kind) + ')</b> | Zone: ' + esc(T.zone) + ' | Start cash: ' + cash + ' | Team code: ' + t + '</p><p>' + roles + '</p>' +
      '<p>Every Wave has four steps: <b>Make and price, Supply run, Market open, Close.</b> Prices are written only during Make and price.</p>' +
      '<p class="small">Phone ledger (optional): scan the QR, or type aiprof.org.in/simulations/sim-018-gate-to-galli/ledger.html#team=' + t + '&amp;size=' + size + '</p>';
  }
  function worksheet(kd) {
    return '<h3>Price worksheet (do both boxes before you write an MRP)</h3><p><b>Box A, cost-plus (from the factory up)</b></p>' +
      '<p>Our cost per lamp: Rs ' + blank(4) + ' + our markup Rs ' + blank(4) + ' = gate price Rs ' + blank(4) + '</p><p>+ wholesaler\'s margin Rs ' + blank(4) + ' + shop\'s margin Rs ' + blank(4) + ' + trip cost per lamp Rs ' + blank(4) + ' (a ticket costs Rs 100 to 250 and carries 10)</p>' +
      '<p>= MRP we would need: Rs ' + blank(5) + '</p>' + (kd ? '<p><i>Our cost per lamp falls as we make more. Cost of lamp 1: Rs 250. Cost of lamp 36: Rs 100.</i></p>' : '') +
      '<p><b>Box B, retail-minus (from the shopper down)</b></p><p>What would a home pay for our lamp? Rs ' + blank(4) + ' (look at the market, ask the shops)</p>' +
      '<p>- shop\'s margin Rs ' + blank(4) + ' - wholesaler\'s margin Rs ' + blank(4) + ' - trip cost per lamp Rs ' + blank(4) + '</p><p>= gate price the market leaves us: Rs ' + blank(4) + ' ; our cost Rs ' + blank(4) + ' ; our margin per lamp Rs ' + blank(4) + '</p>' +
      '<p>Which box gives the higher MRP? ' + blank(8) + ' Which one will the shopper accept? ' + blank(8) + '</p><p>Plan: MRP Wave 1 Rs ' + blank(3) + ' | Wave 2 Rs ' + blank(3) + ' | Wave 3 Rs ' + blank(3) + ' | Wave 4 Rs ' + blank(3) + '</p>' +
      '<p><b>Remember: a printed MRP can come down later but never go up.</b></p>';
  }
  function makerRules(t) {
    var s = E.SIZES[size], L = [];
    if (t === 'DY') L.push('You make the Diyora 12-hour rechargeable study lamp. You hold a patent on its battery pack. You start with ' + s.dyStart + ' lamps already made.',
      '<b>Make</b> during Make and price only, from the Teller: up to ' + s.dyMake + ' lamps a Wave at Rs 250 each.');
    if (t === 'KD') L.push('You make the Kandeel 8-hour rechargeable study lamp in a big new plant. The plant starts in Wave 2. In Wave 1 your job is to visit the market and note Diyora\'s MRP and prices.',
      '<b>Make</b> from Wave 2, during Make and price only, from the Teller: up to ' + s.kdMake + ' lamps a Wave. The cost of each lamp depends on how many you have made in total: lamps 1 to 10 Rs 250 each, 11 to 20 Rs 200, 21 to 35 Rs 150, 36 and over Rs 100.');
    if (t === 'TB') L.push('You make a simple 8-hour lamp. Your plant starts in Wave 3.', '<b>Make</b> up to 15 lamps a Wave at Rs 150 each.');
    L.push('<b>MRP</b>: write an MRP on every lamp before it leaves the Factory. Nobody may raise a printed MRP. You may tell holders of your lamps to strike it through and write a lower one. A new batch may carry a higher MRP.',
      '<b>Sell</b> only in cases of 5 lamps, to wholesalers or shops. Write your price in the "Maker sold at" box.',
      '<b>Trips</b>: at most 2 trip tickets a Wave. A ticket carries up to 10 lamps one way. Fares are on the fare card.',
      '<b>Direct desk</b> (Market open only): you may sell single lamps to City or Town households at your desk, at or below MRP. Courier fee to the Ticket clerk: Rs 100 a lamp (City), Rs 150 (Town). No Village courier.',
      '<b>Board</b>: put your gate price on your price board during Make and price. One volume price is allowed ("10 or more: Rs ...").',
      'Open your situation envelope at the facilitator\'s word. Sealed envelopes may reach you; open each only when told, decide, and hand it back sealed.',
      'At the end the Bank buys any unsold lamp at Rs 100.');
    return '<p>' + L[0] + '</p><ol>' + L.slice(1).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
  }
  function wholesalerRules(t) {
    var cap = E.C.caps[t], rent = E.C.rent[t];
    return '<p>You are a wholesaler. You buy from makers and sell to shops and to the other wholesaler.</p><ul>' +
      '<li><b>W1</b> You may not sell to households. If one asks, send them to a shop.</li>' +
      '<li><b>W2</b> You may buy and sell any number of lamps (makers sell to you in cases of 5). You may hold at most ' + cap + ' lamps at any moment, both brands together.</li>' +
      '<li><b>W3</b> Trips: at most 3 tickets a Wave. Fares are on the fare card. Anything sent to the VILLAGE goes in the Village Road box and arrives next Wave.</li>' +
      '<li><b>W4</b> Rent: Rs ' + rent + ' to the Teller at every Close.</li><li><b>W5</b> You may sell on credit: fill a credit slip, both Owners sign, due by Final close.</li>' +
      '<li><b>W6</b> Put your buy and sell prices on your board during Make and price. Delivery and credit can be agreed freely; the price is the board price.</li>' +
      '<li>Write your price in the "Wholesale 1" box (or "Wholesale 2" if another wholesaler sold the lamp before you).</li>' +
      (t === 'GD' && size === 30 ? '<li>At 30 students you also serve Town Kirana.</li>' : '') +
      (t === 'TW' ? '<li>You are the nearest wholesaler to the Village: the road from the Town to the Village costs Rs 100 a ticket and takes one Wave.' + (size === 90 ? ' One sealed envelope may reach you.' : '') + '</li>' : '') + '</ul>';
  }
  function retailerRules(t) {
    var x = '<p>Cap: you may hold at most <b>' + E.C.caps[t] + '</b> lamps.' + (E.TEAMS[t].note ? ' You are a ' + esc(E.TEAMS[t].note) + '.' : '') + '</p><ol>' +
      '<li>You sell only to households, one lamp per buyer card, during Market open.</li><li>Buy from a wholesaler (any number) or from a maker (cases of 5 only).</li>' +
      '<li>Trips: at most 1 ticket a Wave. You may also wait for a wholesaler to deliver.</li>' +
      '<li>Write the shelf price on your price tag during Make and price. It may not be above the MRP printed on the lamp. If a maker says so, strike the MRP through and write the lower one.</li>' +
      '<li>When you sell: write the shelf price in the "Shelf price" box; the shopper writes the price and your shop on the buyer card; clip card to lamp; put both in this Wave\'s Sold envelope. Write the total on the envelope.</li>' +
      '<li>At Close take the envelope to the Teller and get paid in Market notes.</li><li>Never hold more lamps than your cap.</li><li>Selling above MRP: if a shopper complains, you pay Rs 300 at Close.</li></ol>';
    if (t === 'OS') x += '<p>You have no shop floor. During Market open you may sell to any City or Town household; pay the courier fee per lamp (City Rs 100, Town Rs 150) to the Ticket clerk.</p>';
    if (t === 'HS') x += '<p>The Village is the farthest zone. Anything sent to you by road arrives one Wave after it is sent. One sealed envelope may reach you.</p>';
    if (t === 'TK' && size === 30) x += '<p>Village households may also buy from you (they pay Rs 50 bus fare). One sealed envelope may reach you.</p>';
    return x;
  }
  function shopperRules() {
    return '<p>You are homes that need a study lamp. Your buyer cards are your money: each card shows what that home would pay for each lamp.</p><ol>' +
      '<li>Each Wave the facilitator deals your new cards. Cards marked "waiting" come back too.</li>' +
      '<li>During Market open, visit the shops in your own zone. Village homes buy only at the Haat Stall (at 30 students, where there is no Haat, at Town Kirana after taking Rs 50 bus fare off both values).</li>' +
      '<li>For every lamp in stock: <b>money left = card value for that lamp minus its shelf price.</b> Buy the lamp with the most money left, if that is 0 or more. On a tie take the 12-hour lamp; between two 8-hour lamps take Kandeel. City and Town homes may also buy single lamps at a maker\'s Direct desk in the Factory.' + (size === 90 ? ' Use the card\'s Tezbatti line for Tezbatti lamps.' : '') + '</li>' +
      '<li>If there are lamps in stock but every one leaves less than 0: <b>Too dear.</b> First time: tick the card\'s corner and put it in "Too dear (waiting)"; it plays next Wave. Already ticked, or Wave 4: put it in "Too dear (gone)".</li>' +
      '<li>If there is no lamp at all in stock that you can reach: <b>Not on the shelf (gone).</b></li>' +
      '<li><b>Deal hunter</b> card: if the tag shows a cut of 30% or more from the MRP printed on the lamp, add Rs 50 to both values.</li>' +
      '<li><b>Reads the MRP</b> card: check the lamp before paying. If the shelf price is above the printed MRP, do not buy. Fill a complaint slip and hand it to the facilitator. The card counts as Too dear.</li>' +
      '<li>To buy: write the shelf price and the shop on the card and hand it to the shop. You keep nothing; the lamp is "taken home".</li>' +
      '<li>Tally keeper: at every Close count your three trays per zone and report them.</li>' +
      '<li>You may not buy from a wholesaler or a godown, and you may not buy during Supply run.</li></ol>';
  }
  function pahiyaRules() {
    return '<ul><li><b>Ticket clerk</b>: sells trip tickets (fare card), writes route and Wave on each; sells courier slips at the Direct desk rate (Rs 100 City, Rs 150 Town)' + (size === 90 ? ' and for the Online Seller' : '') + '; keeps the fares total.</li>' +
      '<li><b>Checkpost guard</b>: stands in the middle aisle; collects every used ticket; charges double fare for any lamp moving without a ticket; runs the Village Road box (lamps in with their ticket, labelled with the receiving team; hand over at the start of the next Supply run; nothing sent in Wave 4 arrives). At Final close count used tickets by kind: maker, wholesaler, retailer, courier.</li>' +
      '<li><b>Tellers (two)</b>: sell new lamps to makers during Make and price only, by the rules on the makers\' sheets, and write each maker\'s running total; take rent and fines at Close; redeem Sold envelopes (check the count of chits and the total); in Wave 2 report the lowest shelf price on any lamp sold; at Final close buy every unsold lamp at Rs 100.</li>' +
      '<li><b>Console clerk</b>: types Close numbers into the facilitator\'s laptop.</li><li><b>Road keeper</b> (sixth student): runs the Village Road box.</li><li>You never trade lamps yourselves.</li></ul>';
  }
  function roleSheets() {
    return E.SIZES[size].teams.map(function (t) {
      var k = E.TEAMS[t].kind, body = k === 'Maker' ? makerRules(t) : k === 'Wholesaler' ? wholesalerRules(t) : k === 'Retailer' ? retailerRules(t) : k === 'Shoppers' ? shopperRules() : pahiyaRules();
      var back = k === 'Maker' ? '<div class="pg-break"></div><p class="small"><b>' + esc(E.TEAMS[t].name) + ': back of the role sheet</b></p>' + worksheet(t === 'KD') : '';
      return '<div class="sheetA4">' + band(t) + body + foot() + back + '</div>';
    }).join('<div class="pg-break"></div>');
  }
  /* ---------- 8.2 fare card ---------- */
  function fareTable() {
    var z = ['GODOWN', 'CITY', 'TOWN', 'VILLAGE'];
    return '<table class="fares"><thead><tr><th>From / to</th>' + z.map(function (x) { return '<th>' + (x === 'VILLAGE' ? 'VILLAGE (arrives next Wave)' : x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ['FACTORY', 'GODOWN', 'CITY', 'TOWN'].map(function (f) { return '<tr><th scope="row">' + f + '</th>' + z.map(function (t) { return '<td>' + (f === t ? '-' : E.fare(f, t)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function fareCard() {
    var caps = E.SIZES[size].retailers.concat(E.SIZES[size].wholesalers).map(function (t) { return E.TEAMS[t].name + ' ' + E.C.caps[t]; }).join(', ');
    return '<div class="sheetA4"><h3>Fares (Rs per ticket; one ticket carries up to 10 lamps, one way)</h3>' + fareTable() +
      '<p>Trips per Wave: makers 2, wholesalers 3, retailers 1. Moves inside a zone are free. No ticket: double fare.</p><p>Courier (Direct desk' + (size === 90 ? ', Online Seller' : '') + '): City Rs 100 a lamp, Town Rs 150. No Village courier.</p>' +
      '<p>Caps: ' + caps + '.</p><p>Rent at every Close: City Godown Rs 100' + (size >= 60 ? ', Town Wholesale Rs 50' : '') + '. Unsold lamps at the end: Rs 100 each from the Bank.</p>' +
      '<p><b>The shopper rule:</b> money left = value minus shelf price; most money left wins if 0 or more; in stock but too high: Too dear; nothing in stock: Not on the shelf.</p>' +
      '<p>Example: a card values Kandeel at Rs 450 and the tag says Rs 400. Money left = Rs 50. A Diyora lamp at Rs 650 on a card worth Rs 600 leaves minus Rs 50, so the card buys Kandeel.</p>' + foot() + '</div>';
  }
  /* ---------- 8.3 chits ---------- */
  function battery(full) {
    return '<svg class="bat" viewBox="0 0 40 18" aria-hidden="true"><rect x="1" y="1" width="34" height="16" fill="none" stroke="#000" stroke-width="2"/><rect x="35" y="5" width="4" height="8" fill="#000"/><rect x="3" y="3" width="' + (full ? 30 : 20) + '" height="12" fill="#000"/></svg>';
  }
  function chits(brand, prefix, n, label, full) {
    var out = '', i;
    for (i = 1; i <= n; i++) {
      out += '<div class="chit">' + battery(full) + '<p class="ch1"><b>' + brand + '</b> ' + label + '</p><p class="ch2">No. ' + prefix + '-' + pad(i) + '</p><p class="ch2">MRP Rs ________ <span class="tiny">(incl. of all taxes)</span></p>' +
        '<p class="tiny"><b>Price Trail</b> (write in pencil)</p><div class="trail"><div>Maker sold at<br>Rs</div><div>Wholesale 1<br>Rs</div><div>Wholesale 2<br>Rs</div><div>Shelf price<br>Rs</div></div><p class="tiny">Nobody may raise a printed MRP. Illustrative.</p></div>';
    }
    return '<div class="grid12">' + out + '</div>';
  }
  /* ---------- small slips ---------- */
  function repeat(n, html, cls) { var o = ''; for (var i = 0; i < n; i++) o += '<div class="' + cls + '">' + html + '</div>'; return o; }
  function notes() {
    var c = COUNTS[size].notes;
    return [[500, 'solid', c[0]], [100, 'dashed', c[1]], [50, 'dotted', c[2]]].map(function (v) {
      return '<p class="small noprint">Rs ' + v[0] + ' notes: ' + v[2] + ' (' + Math.ceil(v[2] / 24) + ' sheets)</p><div class="grid24">' + repeat(24, '<p>Market note</p><p class="big">Rs ' + v[0] + '</p><p class="tiny">Gate to Galli · Not real money</p>', 'note n' + v[1]) + '</div>';
    }).join('<div class="pg-break"></div>');
  }
  function tickets() {
    return '<div class="grid20">' + repeat(20, '<p><b>Pahiya Transport trip ticket</b> No. ____ · Wave: 1 2 3 4 (circle)</p><p>From: __________ To: __________ Team: ________ Driver: ________</p><p>Lamps carried (max 10): ___ Fare paid Rs ____ Clerk ____</p><p class="tiny">Hand this to the Checkpost guard when you arrive. VILLAGE: lamps arrive next Wave. Illustrative.</p>', 'tk') + '</div>';
  }
  function credit() {
    return '<div class="grid12w">' + repeat(12, '<p><b>Credit slip</b> No. ____ Wave ____</p><p>Buyer (team): ____________ owes Seller (team): ____________ Rs ________</p><p>For: ____ lamps of DIYORA / KANDEEL' + (size === 90 ? ' / TEZBATTI' : '') + ' at Rs ____ each</p><p>Due by Final close. Unpaid at Final close is lost to the seller.</p><p>Buyer Owner ________ Seller Owner ________</p><p>Paid at Final close: Rs ________</p>', 'slip') + '</div>';
  }
  function brandRows(cols) {
    var b = ['DIYORA 12-hour', 'KANDEEL 8-hour'].concat(size === 90 ? ['TEZBATTI 8-hour'] : []);
    return b.map(function (x) { return '<tr><th scope="row">' + x + '</th>' + cols.map(function () { return '<td style="height:3em"></td>'; }).join('') + '</tr>'; }).join('');
  }
  function board() {
    return '<div class="sheetA4 land"><h3>[Team name] price board <span style="font-weight:400">| Wave ____</span></h3><table><thead><tr><th>Lamp</th><th>We sell at (Rs)</th><th>10 or more (Rs, optional)</th><th>We buy at (wholesalers only)</th></tr></thead><tbody>' + brandRows([1, 2, 3]) +
      '</tbody></table><p>Prices hold until the next Make and price. Delivery and credit by agreement.</p>' + foot() + '</div>';
  }
  function tag() {
    var face = '<h3>[Shop name] <span style="font-weight:400">| Wave ____</span></h3><p class="big2">DIYORA 12-hour: MRP Rs ____ Our price Rs ____</p><p class="big2">KANDEEL 8-hour: MRP Rs ____ Our price Rs ____</p>' + (size === 90 ? '<p class="big2">TEZBATTI 8-hour: MRP Rs ____ Our price Rs ____</p>' : '') + '<p>In stock: tick ___ ___ ___</p>';
    return '<div class="sheetA4"><div class="tent">' + face + '</div><p class="tiny" style="text-align:center">fold here</p><div class="tent flip">' + face + '</div></div>';
  }
  function soldLabels() { return '<div class="grid16">' + repeat(16, '<p><b>Sold envelope</b> Shop: ____________ Wave: ____</p><p>Cards and lamps inside: ____</p><p>Total of shelf prices: Rs ________</p><p>Teller\'s check ____ Paid Rs ________</p>', 'lab') + '</div>'; }
  function trays() { return '<div class="sheetA4">' + ['TOO DEAR (waiting): tick the corner; plays next Wave', 'TOO DEAR (gone)', 'NOT ON THE SHELF (gone)'].map(function (t) { return '<div class="tray">' + t + '</div>'; }).join('') + '</div>'; }
  function tally() {
    var bh = '<th>Bought Diyora</th><th>Bought Kandeel</th>' + (size === 90 ? '<th>Bought Tezbatti</th>' : '');
    var zs = size === 30 ? ['City', 'Town', 'Village'] : [''], nc = size === 90 ? 8 : 7, rows = '';
    [1, 2, 3, 4].forEach(function (w) { zs.forEach(function (z) { rows += '<tr><td>' + w + '</td><td>' + z + '</td>' + '<td style="height:1.8em"></td>'.repeat(nc) + '</tr>'; }); });
    return '<div class="sheetA4"><h3>[Team] tally <span style="font-weight:400">| Tally keeper ____________</span></h3><table class="tight"><thead><tr><th>Wave</th><th>Zone</th><th>Cards in (new + waiting)</th>' + bh + '<th>Too dear waiting</th><th>Too dear gone</th><th>Not on the shelf</th><th>Complaints</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>Check: cards in = bought + three trays.</p><p>Final close: total money left on bought cards Rs ________ ; homes with no lamp ____</p>' + foot() + '</div>';
  }
  function bank() {
    var r = function (n, c) { var o = ''; for (var i = 0; i < n; i++) o += '<tr>' + '<td style="height:1.6em"></td>'.repeat(c) + '</tr>'; return o; };
    return '<div class="sheetA4"><h3>Bank tally <span style="font-weight:400">| Teller ____________</span></h3><p><b>Lamps made</b></p><table class="tight"><thead><tr><th>Wave</th><th>Diyora made (running total)</th><th>Kandeel made (running total, cost of next lamp)</th>' + (size === 90 ? '<th>Tezbatti</th>' : '') + '</tr></thead><tbody>' + r(4, size === 90 ? 4 : 3) + '</tbody></table>' +
      '<p><b>Sold envelopes redeemed</b></p><table class="tight"><thead><tr><th>Wave</th><th>Shop</th><th>Diyora count / Rs</th><th>Kandeel count / Rs</th>' + (size === 90 ? '<th>Tezbatti</th>' : '') + '</tr></thead><tbody>' + r(12, size === 90 ? 5 : 4) + '</tbody></table>' +
      '<p>Wave 2: lowest shelf price on any lamp sold Rs ________ (or "none sold")</p><p><b>Rent and fines received</b></p><table class="tight"><thead><tr><th>Wave</th><th>Team</th><th>Rs</th><th>Reason</th></tr></thead><tbody>' + r(6, 4) + '</tbody></table>' +
      '<p><b>Final close salvage</b></p><table class="tight"><thead><tr><th>Team</th><th>Lamps</th><th>Rs</th></tr></thead><tbody>' + r(5, 3) + '</tbody></table>' + foot() + '</div>';
  }
  function waveLog() {
    var rows = ''; for (var i = 0; i < 14; i++) rows += '<tr>' + '<td style="height:1.7em"></td>'.repeat(8) + '</tr>';
    return '<div class="sheetA4"><h3>[Team] Wave log <span style="font-weight:400">| Wave ____</span></h3><table class="tight"><thead><tr><th>Time</th><th>Bought / Sold / Made / Ticket / Rent / Fine / Credit</th><th>Brand</th><th>Count</th><th>Price each</th><th>Total</th><th>Cash or credit</th><th>With whom</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>End of Wave: cash counted Rs ________ ; lamps held: Diyora ____ Kandeel ____' + (size === 90 ? ' Tezbatti ____' : '') + '</p>' + foot() + '</div>';
  }
  function resultSlip() {
    return '<div class="sheetA4"><h3>[Team] result</h3><p>Start cash Rs ________ | End cash Rs ________ | Unsold lamps sold to the Bank ____ x Rs 100 = Rs ________</p><p>Credit owed to us, paid Rs ________ | Credit owed to us, unpaid (lost) Rs ________</p>' +
      '<p><b>Profit</b> = end cash + salvage (if not already in cash) - start cash = Rs ____________</p><p>Lamps we sold: to the trade ____ to households ____ ; average price we sold at Rs ______ ; average price we paid Rs ______</p>' +
      '<p>Makers only: our board objective (from the situation card) ______________________________ Met / Partly met / Not met</p>' + foot() + '</div>';
  }
  function complaints() { return '<div class="grid12w">' + repeat(12, '<p><b>Consumer complaint</b> Wave ____</p><p>Shop: ____________ Lamp: DIYORA / KANDEEL' + (size === 90 ? ' / TEZBATTI' : '') + '</p><p>Printed MRP Rs ____ Price asked Rs ____</p><p>Household team: ________ Card ID: ________</p><p>Hand to the facilitator. The shop pays Rs 300 at Close.</p>', 'slip') + '</div>'; }
  function zones() {
    return ['FACTORY', 'GODOWN', 'CITY', 'TOWN', 'VILLAGE', 'BANK AND TRANSPORT'].map(function (z) { return '<div class="zone">' + z + '</div>'; }).join('<div class="pg-break"></div>') +
      '<div class="pg-break"></div><div class="zone" style="font-size:64pt">VILLAGE ROAD</div><p style="font-size:20pt;text-align:center">Lamps sent to the Village wait here for one Wave. Label every bundle with the receiving team.</p>';
  }
  function exitStrips() {
    return repeat(4, '<p><b>Exit ticket.</b> A maker launches a fitness band at a high price and lowers it every two months. Name this pricing strategy and give two conditions that make it work.</p><div class="lines"><div></div><div></div><div></div><div></div><div></div></div><p class="tiny">Name or roll number (optional): ______________</p>', 'strip');
  }
  function cases() {
    var C = [
      ['1. Rivals agreeing a price is a cartel: the cement case.', 'In an order of 31 August 2016, the Competition Commission of India found that ten cement companies had used their industry body, the Cement Manufacturers\' Association, to share prices and production and dispatch figures, and had acted together on prices and supply. It fined the ten companies and the Association a total of about Rs 6,317 crore (UltraTech Rs 1,175.49 crore and ACC Rs 1,147.59 crore among them).', 'Game moment: the envelopes (D5).',
        'SCC Online Blog, 1 September 2016 (gives the decision date and each penalty), https://www.scconline.com/blog/post/2016/09/01/cci-imposes-penalties-upon-cement-companies-for-cartelisation/ ; Business Standard, 1 September 2016 (same penalties), https://www.business-standard.com/article/companies/cci-slaps-rs-6-700-crore-fine-on-11-cement-firms-116083101289_1.html . The total is the sum of the listed penalties. Press headlines of "Rs 6,700 crore" add a separate Rs 397.51 crore penalty on Shree Cement, which is not counted here.'],
      ['2. No sale above MRP, and the MRP includes all taxes.', 'Under the Legal Metrology (Packaged Commodities) Rules, 2011, the retail sale price is "the maximum price at which the commodity in packaged form may be sold to the consumer inclusive of all taxes" (rule 2(m)), printed as "MRP Rs ... incl. of all taxes". No retail dealer, manufacturer, packer, importer or wholesale dealer may sell a packaged commodity above it (rule 18(2)). Because the MRP is the most the shopper can be asked to pay, every trade margin and every rupee of freight has to fit inside it.', 'Game moments: the MRP rule, Reads the MRP cards, and the Price Trail (D3).',
        'Legal Metrology (Packaged Commodities) Rules, 2011, text as amended up to 13 February 2026, compiled by Khaitan &amp; Co, https://www.khaitanco.com/sites/default/files/2026-03/Legal%20Metrology%20%28Packaged%20Commodities%29%20Rules%202011.pdf ; rule numbers match the Nagaland Legal Metrology Department\'s copy of the 2011 Rules, https://legalmetrology.nagaland.gov.in/documents/11/9_The_Legal_Metrology_Package_Commodities_Rules_2011.pdf (two sources agree).'],
      ['3. A fake "was" price is an unfair trade practice.', 'The Consumer Protection Act, 2019 defines an unfair trade practice to include a false or misleading representation that "materially misleads the public concerning the price at which a product or like products" have been or are ordinarily sold, and advertising goods at a "bargain price" that they are not really offered at (section 2(47)).', 'Game moment: Deal hunter cards and the envelopes (D5).',
        'India Code, The Consumer Protection Act, 2019, https://www.indiacode.nic.in/bitstream/123456789/18964/1/cpa.pdf (primary).'],
      ['4. Penetration at national scale: Jio\'s launch.', 'Reliance Jio began services on 5 September 2016 with a Welcome Offer of unlimited 4G data, voice, video and messaging "completely free up to 31 December 2016", and said domestic voice calls would be free for its subscribers "forever".', 'Game moment: Kandeel\'s launch price and falling cost (D2).',
        'Reliance Industries media release, 2 September 2016 (file date), https://www.ril.com/sites/default/files/2023-01/Media-Release-JIO-02092016.pdf (primary; the company\'s own release).'],
      ['5. Reaching villages through people: Project Shakti.', 'Hindustan Unilever says its Project Shakti has enabled more than 2,00,000 rural women to work as independent micro-entrepreneurs, called Shakti Ammas, who sell everyday products in their villages.', 'Game moment: the Village Road and the Haat\'s small shelf (D1, D4); the Rural agents route in Rate List.',
        'Hindustan Unilever, "Creating opportunities for women in our value chain", 5 March 2026, https://www.hul.co.in/news/news-search/2026/creating-opportunities-for-women-in-our-value-chain/ (single source; the company\'s own page).'],
      ['6. Small packs for small budgets: the shampoo sachet.', 'C.K. Ranganathan of Chik India (later CavinKare) marketed and popularised the shampoo sachet for rural buyers whom big companies had ignored; sachets made the product affordable, brought in first-time buyers, and drew larger firms such as Hindustan Unilever into that market.', 'Game moment: Village buyer cards with low values (D1, D3) and the Kesumi sachet file in Rate List.',
        'ThePrint, excerpt from "Winning Middle India" by Bala Srinivasa and T.N. Hari (Penguin), 12 November 2022, https://theprint.in/pageturner/excerpt/cavinkare-shampoo-sachet-that-was-the-true-pioneer-of-middle-india-market/1209049 (single source; no launch year or sachet price is given there, so none is claimed here).']];
    return '<div class="sheetA4"><h3>Gate to Galli: what really happens in Indian pricing and distribution</h3><p class="small">The game\'s firms and numbers are invented. These facts are real. All sources were accessed on 20 December 2026. Sources are on the back.</p>' +
      C.map(function (c) { return '<p><b>' + c[0] + '</b> ' + c[1] + ' <i>' + c[2] + '</i></p>'; }).join('') + '</div><div class="pg-break"></div><div class="sheetA4"><h3>Sources</h3><ol class="src">' +
      C.map(function (c) { return '<li>' + c[3] + '</li>'; }).join('') + '</ol>' + foot() + '</div>';
  }

  var ITEMS = [
    ['roles', 'Role sheets', function () { return 'One per team (' + E.SIZES[size].teams.length + '). Makers\' sheets print front and back.'; }, roleSheets],
    ['worksheet', 'Maker price worksheet (write-on)', function () { return COUNTS[size].worksheets + ' plus 2 spares.'; }, function () { return E.SIZES[size].makers.map(function (m) { return '<div class="sheetA4"><p class="small"><b>' + esc(E.TEAMS[m].name) + '</b></p>' + worksheet(m === 'KD') + foot() + '</div>'; }).join('<div class="pg-break"></div>'); }],
    ['fares', 'Fare and rules card', function () { return 'One per team (' + E.SIZES[size].teams.length + ').'; }, fareCard],
    ['chitsD', 'Lamp chits: Diyora', function () { return COUNTS[size].chD + ' chits, 12 per sheet (' + Math.ceil(COUNTS[size].chD / 12) + ' sheets).'; }, function () { return chits('DIYORA', 'D', COUNTS[size].chD, '12-hour study lamp', true); }],
    ['chitsK', 'Lamp chits: Kandeel', function () { return COUNTS[size].chK + ' chits, 12 per sheet (' + Math.ceil(COUNTS[size].chK / 12) + ' sheets).'; }, function () { return chits('KANDEEL', 'K', COUNTS[size].chK, '8-hour study lamp', false); }],
    ['chitsT', 'Lamp chits: Tezbatti (90 only)', function () { return size === 90 ? '48 chits (4 sheets).' : 'Not needed at this size.'; }, function () { return size === 90 ? chits('TEZBATTI', 'T', 48, '8-hour lamp', false) : '<p>Not needed at this class size.</p>'; }],
    ['notes', 'Market notes', function () { var c = COUNTS[size].notes; return c[0] + ' x Rs 500, ' + c[1] + ' x Rs 100, ' + c[2] + ' x Rs 50 (24 per sheet).'; }, notes],
    ['tickets', 'Trip tickets', function () { return COUNTS[size].tickets + ' tickets, 20 per sheet (' + Math.ceil(COUNTS[size].tickets / 20) + ' sheets).'; }, tickets],
    ['credit', 'Credit slips', function () { return COUNTS[size].credit + ' slips, 12 per sheet.'; }, credit],
    ['board', 'Price board (makers and wholesalers)', function () { return COUNTS[size].boards + ', A4 landscape, write in pencil.'; }, board],
    ['tag', 'Price tag (retailers)', function () { return COUNTS[size].tags + ', fold into a tent.'; }, tag],
    ['sold', 'Sold envelope labels', function () { return COUNTS[size].sold + ' labels (one per retailer and maker per Wave), 16 per sheet.'; }, soldLabels],
    ['trays', 'Tray labels', function () { return COUNTS[size].trays + ' set' + (COUNTS[size].trays > 1 ? 's' : '') + ' (one per shopper team).'; }, trays],
    ['tally', 'Shopper tally sheet', function () { return COUNTS[size].tally + ' (one per shopper team).'; }, tally],
    ['bank', 'Bank tally sheet', function () { return '1.'; }, bank],
    ['log', 'Wave log (paper backup)', function () { return COUNTS[size].logs + ' (one per trading team).'; }, waveLog],
    ['result', 'Result slip', function () { return COUNTS[size].results + ' (one per trading team).'; }, resultSlip],
    ['complaint', 'Complaint slips', function () { return '12, 12 per sheet.'; }, complaints],
    ['zones', 'Zone signs', function () { return '7 sheets, A4 landscape.'; }, zones],
    ['exit', 'Exit ticket strips', function () { return COUNTS[size].exit + ' strips, 4 per sheet (' + Math.ceil(COUNTS[size].exit / 4) + ' sheets).'; }, exitStrips],
    ['cases', 'Real-cases sheet', function () { return COUNTS[size].cases + ' (one per team), one A4 sheet printed on both sides.'; }, cases]
  ];

  function build() {
    var host = document.getElementById('items');
    host.innerHTML = ITEMS.map(function (it) {
      return '<section class="pr" id="' + it[0] + '"><div class="noprint prhead"><h2>' + esc(it[1]) + '</h2><p class="small">' + esc(it[2]()) + '</p><button type="button" data-print="' + it[0] + '">Print ' + esc(it[1].toLowerCase()) + '</button></div><div class="prbody">' + it[3]() + '</div></section>';
    }).join('') + '<section class="pr noprint" id="tests"><h2>Concept tests</h2><p>Forms A and B are on their own page: <a href="concept-tests.html">concept tests</a>.</p></section>';
    document.getElementById('sizeNote').textContent = 'Counts and QR codes below are for ' + size + ' students.';
    [].forEach.call(document.querySelectorAll('[data-size]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-size') === size)); });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
    if (b.getAttribute('data-size')) { size = +b.getAttribute('data-size'); try { localStorage.setItem('gatetogalli.print.size', String(size)); } catch (e) { /* ignore */ } build(); return; }
    var id = b.getAttribute('data-print');
    if (id) {
      document.body.classList.add('one');
      [].forEach.call(document.querySelectorAll('.pr'), function (s) { s.classList.toggle('sel', s.id === id); });
      window.print();
      setTimeout(function () { document.body.classList.remove('one'); }, 500);
    }
    if (b.id === 'printall') { document.body.classList.remove('one'); window.print(); }
  });
  function init() {
    try { var s = +localStorage.getItem('gatetogalli.print.size'); if ([30, 60, 90].indexOf(s) >= 0) size = s; } catch (e) { /* ignore */ }
    var m = /size=(30|60|90)/.exec(location.hash || ''); if (m) size = +m[1];
    build();
    if (location.hash && /^#[a-z]+$/.test(location.hash)) { var el = document.getElementById(location.hash.slice(1)); if (el && el.scrollIntoView) el.scrollIntoView(); }
  }
  window.__print = { build: build, setSize: function (n) { size = n; build(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
