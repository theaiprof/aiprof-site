/* SIM-018 Gate to Galli: team phone ledger, screens T-0 to T-6 (spec S05 5.6, S06 6.12).
   Reads #team=XX&size=NN from the role sheet's QR. Keeps a private ledger for one team in this phone's
   localStorage (key gatetogalli.v1). It never sends anything and holds no board targets. MIT licence. */
(function () {
  'use strict';
  var E = window.G2G, KEY = 'gatetogalli.v1', view, ctx;
  var st = loadAll(), ui = { scr: 'T-0', form: null, msg: '', err: '', tab: null };

  function loadAll() { try { var x = JSON.parse(localStorage.getItem(KEY)); return x && x.teams ? x : { teams: {}, current: null }; } catch (e) { return { teams: {}, current: null }; } }
  function saveAll() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignore */ } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function esc(t) { return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rs(n) { return 'Rs ' + E.inr(n); }
  function cur() { return st.current ? st.teams[st.current] : null; }
  function parseHash() {
    var h = (location.hash || '').replace(/^#/, ''), o = {};
    h.split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) o[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    var size = [30, 60, 90].indexOf(+o.size) >= 0 ? +o.size : 60;
    var team = String(o.team || '').toUpperCase();
    if (E.SIZES[size].teams.indexOf(team) < 0) team = '';
    return { team: team, size: size };
  }
  function pick(team, size) {
    var k = team + '|' + size + '|' + today();
    if (!st.teams[k]) st.teams[k] = { team: team, size: size, date: today(), wave: 1, entries: [], cards: [], counted: {}, copies: false, final: { counted: '', unsold: '' } };
    st.current = k; saveAll();
  }
  function kind(t) { return E.TEAMS[t].kind; }
  function brands(size) { return size === 90 ? ['DY', 'KD', 'TB'] : ['DY', 'KD']; }
  function trading(t) { return ['Maker', 'Wholesaler', 'Retailer'].indexOf(kind(t)) >= 0; }

  /* ---------- T-0 ---------- */
  function T0() {
    var h = parseHash(), c = cur();
    var team = ui.choose ? '' : (h.team || (c && c.team) || ''), size = ui.size || h.size || (c && c.size) || 60;
    var o = '<p class="eyebrow">T-0 · Team</p>';
    if (team) {
      o += '<div class="sheet copper"><h1>You are ' + esc(E.TEAMS[team].name) + ' (' + esc(kind(team).toLowerCase()) + ').</h1><p>Class of ' + size + ' students. Is that right?</p>' +
        '<div class="stack"><button type="button" class="primary" data-act="yes" data-team="' + team + '" data-size="' + size + '">Yes</button><button type="button" data-act="choose">Choose another team</button></div></div>';
    } else {
      o += '<div class="sheet"><h1>Which team are you?</h1><p class="lbl">Class size</p><div class="seg" role="group" aria-label="Class size">' +
        [30, 60, 90].map(function (n) { return '<button type="button" data-act="size" data-size="' + n + '" aria-pressed="' + (size === n) + '">' + n + '</button>'; }).join('') + '</div>' +
        '<div class="stack">' + E.SIZES[size].teams.map(function (t) { return '<button type="button" class="tile" data-act="yes" data-team="' + t + '" data-size="' + size + '">' + esc(E.TEAMS[t].name) + ' <small>' + esc(kind(t)) + '</small></button>'; }).join('') + '</div></div>';
    }
    o += '<p class="note">This page keeps your team\'s own notes on this phone only. Nothing is sent anywhere.</p>';
    return o;
  }

  /* ---------- T-1 ---------- */
  function rulesFor(t, size) {
    var k = kind(t), C = E.C, L = [];
    var cap = C.caps[t];
    if (k === 'Maker') {
      if (t === 'DY') L.push('You make the 12-hour lamp. You start with ' + E.SIZES[size].dyStart + ' lamps. Make up to ' + E.SIZES[size].dyMake + ' a Wave at Rs 250 each.');
      if (t === 'KD') L.push('Your plant starts in Wave 2. Make up to ' + E.SIZES[size].kdMake + ' a Wave. Lamps 1 to 10 cost Rs 250, 11 to 20 Rs 200, 21 to 35 Rs 150, 36 and over Rs 100.');
      if (t === 'TB') L.push('Your plant starts in Wave 3. Make up to 15 a Wave at Rs 150 each.');
      L.push('Write an MRP on every lamp. Nobody may raise a printed MRP.', 'Sell only in cases of 5, to wholesalers or shops.', 'At most 2 trip tickets a Wave.',
        'Direct desk in Market open: single lamps to City or Town homes, courier Rs 100 (City) or Rs 150 (Town).', 'At the end the Bank buys unsold lamps at Rs 100.');
    } else if (k === 'Wholesaler') {
      L.push('You never sell to households.', 'Buy from makers (cases of 5); sell any number to shops or the other wholesaler.', 'Hold at most ' + cap + ' lamps.', 'At most 3 trip tickets a Wave.',
        'Rent: Rs ' + C.rent[t] + ' at every Close.', 'You may sell on credit slips, due by Final close.');
    } else if (k === 'Retailer') {
      L.push('Sell only to households, one lamp per buyer card, in Market open.', 'Buy from a wholesaler (any number) or a maker (cases of 5).', 'Hold at most ' + cap + ' lamps.',
        'At most 1 trip ticket a Wave.', 'Your shelf price may not be above the printed MRP. A complaint costs Rs 300.', 'At Close the Teller pays you for your Sold envelope.');
      if (t === 'OS') L.push('No shop floor: you may sell to any City or Town home, paying the courier fee per lamp.');
      if (t === 'HS') L.push('Anything sent to you by road arrives one Wave after it is sent.');
    } else if (k === 'Shoppers') {
      L.push('Money left = card value minus shelf price. Buy the lamp with the most money left, if 0 or more.', 'Tie: the 12-hour lamp; between two 8-hour lamps, Kandeel.',
        'In stock but every price too high: Too dear (waiting the first time, gone after).', 'Nothing in stock: Not on the shelf.', 'Deal hunter: a tag 30% or more below the printed MRP adds Rs 50 to both values.',
        'Reads the MRP: above the printed MRP? Do not buy; fill a complaint slip.');
      if (size === 30) L.push('Village cards buy at Town Kirana after taking Rs 50 bus fare off both values.');
    } else {
      L.push('Ticket clerk sells tickets and courier slips.', 'Checkpost guard collects used tickets and runs the Village Road box.', 'Tellers sell lamps to makers, redeem Sold envelopes and buy salvage at Rs 100.', 'You never trade lamps yourselves.');
    }
    return L;
  }
  function fareMini() {
    var z = ['GODOWN', 'CITY', 'TOWN', 'VILLAGE'];
    return '<div class="scrollx"><table class="stick"><thead><tr><th scope="col">From</th>' + z.map(function (x) { return '<th scope="col" class="n">' + (x === 'VILLAGE' ? 'VILLAGE*' : x) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ['FACTORY', 'GODOWN', 'CITY', 'TOWN'].map(function (f) { return '<tr><th scope="row">' + f + '</th>' + z.map(function (t) { return '<td class="n">' + (f === t ? '-' : E.fare(f, t)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="note">Rs per ticket, up to 10 lamps one way. *Arrives next Wave.</p>';
  }
  function T1() {
    var c = cur(), t = c.team;
    var o = '<p class="eyebrow">T-1 · Role card</p><div class="sheet copper"><h1>' + esc(E.TEAMS[t].name) + '</h1><p>' + esc(kind(t)) + ' · Zone: ' + esc(E.TEAMS[t].zone) + (trading(t) ? ' · Start cash: ' + rs(E.C.startCash[t]) : '') + '</p><ul>' +
      rulesFor(t, c.size).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      '<details><summary>Fares (tap to open)</summary><div>' + fareMini() + '</div></details></div>' +
      '<div class="stack"><button type="button" class="primary" data-act="open">' + (kind(t) === 'Shoppers' ? 'Open the shopper tally' : kind(t) === 'Logistics and bank' ? 'Open the Teller\'s helper' : 'Open ledger') + '</button><button type="button" data-act="choose">Choose another team</button></div>' +
      '<p class="note" style="margin-top:24px">Your notes stay on this phone only.</p><button type="button" class="quiet" data-act="clear">Clear this phone</button>';
    return o;
  }

  /* ---------- T-2 ---------- */
  function waveTabs(w) {
    return '<div class="wave-tabs" role="group" aria-label="Wave">' + [1, 2, 3, 4].map(function (n) { return '<button type="button" data-act="wave" data-w="' + n + '" aria-pressed="' + (n === w) + '">Wave ' + n + '</button>'; }).join('') + '</div>';
  }
  function L() { var c = cur(); return E.ledger(c.team, c.size, c.entries); }
  function panel() {
    var c = cur(), l = L(), bs = brands(c.size);
    var o = '<div class="panel" aria-live="polite"><h2>Running totals</h2><dl class="kv"><dt>Cash you should have</dt><dd class="totbig">' + rs(l.cash) + '</dd>';
    bs.forEach(function (b) { o += '<dt>' + E.BRAND[b] + ' lamps held</dt><dd>' + l.held[b] + '</dd>'; });
    if (l.owedToUs > 0) o += '<dt>Credit owed to you</dt><dd>' + rs(l.owedToUs) + '</dd>';
    if (l.weOwe > 0) o += '<dt>Credit you owe</dt><dd>' + rs(l.weOwe) + '</dd>';
    o += '</dl><div class="scrollx"><table class="stack-sm"><thead><tr><th>Lamp</th><th class="n">Avg buy</th><th class="n">Avg sell</th><th class="n">Margin</th></tr></thead><tbody>';
    bs.forEach(function (b) {
      var a = l.avg[b];
      o += '<tr><td data-l="Lamp">' + E.BRAND[b] + '</td><td class="n" data-l="Average buy">' + (a.buy === null ? '-' : rs(a.buy)) + '</td><td class="n" data-l="Average sell">' + (a.sell === null ? '-' : rs(a.sell)) + '</td><td class="n" data-l="Margin per lamp">' + (a.margin === null ? '-' : rs(a.margin)) + '</td></tr>';
    });
    var cap = E.C.caps[c.team], held = 0; bs.forEach(function (b) { held += l.held[b]; });
    o += '</tbody></table></div>' + (cap && held > cap ? '<p class="warnline">You hold ' + held + ' lamps; your cap is ' + cap + '.</p>' : '') + '</div>';
    return o;
  }
  var FORMS = {
    buy: 'Bought lamps', sell: 'Sold lamps', make: 'Made lamps', ticket: 'Ticket or courier', rent: 'Rent or fine', credit: 'Credit paid or received'
  };
  function brandSeg(name, bs, sel) {
    return '<div class="seg" role="group" aria-label="Lamp">' + bs.map(function (b) { return '<button type="button" data-act="fset" data-k="' + name + '" data-v="' + b + '" aria-pressed="' + (sel === b) + '">' + E.BRAND[b] + '</button>'; }).join('') + '</div>';
  }
  function seg(name, opts, sel, label) {
    return '<div class="seg" role="group" aria-label="' + esc(label) + '">' + opts.map(function (p) { return '<button type="button" data-act="fset" data-k="' + name + '" data-v="' + p[0] + '" aria-pressed="' + (sel === p[0]) + '">' + esc(p[1]) + '</button>'; }).join('') + '</div>';
  }
  function num(id, label, val) { return '<label class="lbl" for="' + id + '">' + esc(label) + '</label><input type="number" inputmode="numeric" min="0" id="' + id + '" value="' + esc(val || '') + '">'; }
  function formHTML() {
    var f = ui.form, c = cur(), bs = brands(c.size), t = c.team, k = kind(t);
    if (!f) return '';
    var o = '<div class="entry" role="region" aria-label="' + esc(FORMS[f.type]) + '"><h3 style="margin-top:0">' + esc(FORMS[f.type]) + '</h3>';
    if (f.type === 'buy' || f.type === 'sell') {
      o += '<p class="lbl">Lamp</p>' + brandSeg('brand', bs, f.brand) + num('fq', 'How many', f.q) + num('fp', 'Price each (Rs)', f.p);
      o += '<p class="lbl">Paid</p>' + seg('mode', [['cash', 'Cash'], ['credit', 'Credit slip']], f.mode || 'cash', 'Paid how');
      if (f.type === 'sell' && k === 'Maker') o += '<p class="lbl">Sold to</p>' + seg('to', [['trade', 'Trade (case of 5)'], ['household', 'Household (Direct desk)']], f.to || 'trade', 'Sold to');
    } else if (f.type === 'make') {
      var made = L().made[t], q = +f.q || 0;
      o += num('fq', 'Lamps made this Wave', f.q) + '<p>Cost: ' + rs(E.makeCost(t, made, q)) + (t === 'KD' ? ' (you have made ' + made + '; the next lamp costs ' + rs(E.kdCost(made + 1)) + ')' : '') + '</p>';
    } else if (f.type === 'ticket') {
      o += seg('tk', [['trip', 'Trip ticket'], ['courier', 'Courier fee']], f.tk || 'trip', 'Ticket kind');
      if ((f.tk || 'trip') === 'trip') {
        var zs = E.ZONES;
        o += '<label class="lbl" for="ffrom">From</label><select id="ffrom">' + zs.map(function (z) { return '<option' + (f.from === z ? ' selected' : '') + '>' + z + '</option>'; }).join('') + '</select>' +
          '<label class="lbl" for="fto">To</label><select id="fto">' + zs.map(function (z) { return '<option' + (f.to === z ? ' selected' : '') + '>' + z + '</option>'; }).join('') + '</select>';
        var fr = E.fare(f.from || 'FACTORY', f.to || 'FACTORY');
        o += '<p>Fare: ' + (fr ? rs(fr) : 'none (same zone)') + ((f.to === 'VILLAGE') ? '. Lamps arrive next Wave.' : '') + '</p>';
      } else {
        o += seg('cz', [['C', 'City Rs 100'], ['T', 'Town Rs 150']], f.cz || 'C', 'Courier to') + num('fq', 'Lamps sent', f.q);
      }
    } else if (f.type === 'rent') {
      o += seg('rk', [['rent', 'Rent'], ['fine', 'Fine']], f.rk || 'rent', 'Kind') + num('fp', 'Amount (Rs)', f.p || (E.C.rent[t] && (f.rk || 'rent') === 'rent' ? E.C.rent[t] : (f.rk === 'fine' ? 300 : '')));
    } else if (f.type === 'credit') {
      o += seg('ck', [['creditOut', 'We paid back what we owed'], ['creditIn', 'We received what we were owed']], f.ck || 'creditIn', 'Credit') + num('fp', 'Amount (Rs)', f.p);
    }
    o += (ui.err ? '<p class="err" role="alert">' + esc(ui.err) + '</p>' : '') + '<div class="row"><button type="button" class="primary" data-act="add">Add</button><button type="button" data-act="cancel">Cancel</button></div></div>';
    return o;
  }
  function entryText(e) {
    if (e.type === 'buy') return 'Bought ' + e.q + ' ' + E.BRAND[e.brand] + ' at ' + rs(e.p) + (e.mode === 'credit' ? ' (credit)' : '');
    if (e.type === 'sell') return 'Sold ' + e.q + ' ' + E.BRAND[e.brand] + ' at ' + rs(e.p) + (e.mode === 'credit' ? ' (credit)' : '') + (e.to === 'household' ? ' to households' : '');
    if (e.type === 'make') return 'Made ' + e.q + ' lamps';
    if (e.type === 'ticket') return e.label + ': ' + rs(e.p);
    if (e.type === 'rent' || e.type === 'fine') return (e.type === 'rent' ? 'Rent' : 'Fine') + ': ' + rs(e.p);
    if (e.type === 'creditIn') return 'Credit received: ' + rs(e.p);
    if (e.type === 'creditOut') return 'Credit paid back: ' + rs(e.p);
    if (e.type === 'salvage') return 'Sold ' + e.q + ' ' + E.BRAND[e.brand] + ' to the Bank at Rs 100';
    return e.type;
  }
  function T2() {
    var c = cur(), t = c.team, k = kind(t), w = c.wave;
    var o = '<p class="eyebrow">T-2 · Ledger</p><h1>' + esc(E.TEAMS[t].name) + '</h1>' + waveTabs(w);
    var btns = ['buy', 'sell'];
    if (k === 'Maker') btns = ['make', 'sell', 'buy'];
    btns = btns.concat(['ticket', 'rent', 'credit']);
    if (k === 'Retailer') btns = ['buy', 'sell', 'ticket', 'rent', 'credit'];
    o += '<div class="btngrid">' + btns.map(function (b) { return '<button type="button" data-act="form" data-type="' + b + '">' + esc(FORMS[b]) + '</button>'; }).join('') + '</div>';
    o += formHTML();
    if (ui.msg) o += '<p class="okmsg" role="status">' + esc(ui.msg) + '</p>';
    o += panel();
    var mine = c.entries.filter(function (e) { return e.wave === w; });
    o += '<h2>Wave ' + w + ' entries</h2>' + (mine.length ? '<ul class="loglist">' + mine.map(function (e) { return '<li><span>' + esc(entryText(e)) + '</span></li>'; }).join('') + '</ul>' : '<p class="note">Nothing logged in this Wave yet.</p>');
    o += '<div class="stack">' + (c.entries.length ? '<button type="button" data-act="undo">Undo last entry</button>' : '') +
      (w < 4 ? '<button type="button" data-act="wave" data-w="' + (w + 1) + '">Next Wave</button>' : '') +
      '<button type="button" data-act="go" data-s="T-3">Cash check</button><button type="button" class="primary" data-act="go" data-s="T-4">Final result</button><button type="button" class="quiet" data-act="go" data-s="T-1">Role card</button></div>';
    return o;
  }
  /* ---------- T-3 ---------- */
  function T3() {
    var c = cur(), l = L(), v = c.counted[c.wave];
    var o = '<p class="eyebrow">T-3 · Cash check</p><div class="sheet"><h1>Count your notes</h1><p>Type the total.</p>' + num('cnt', 'Notes counted (Rs)', v) +
      '<div class="row"><button type="button" class="primary" data-act="count">Check</button></div>';
    if (v !== undefined && v !== '') {
      var diff = (+v) - l.cash;
      o += '<p class="totbig">' + (diff === 0 ? 'It matches.' : 'Difference: ' + (diff > 0 ? 'you have ' + rs(diff) + ' more' : 'you have ' + rs(-diff) + ' less') + ' than expected (' + rs(l.cash) + ').') + '</p>';
      if (diff !== 0) o += '<p>The three most common causes:</p><ol><li>A sale not logged.</li><li>A ticket not logged.</li><li>A credit slip logged as cash.</li></ol>';
    }
    return o + '</div><div class="stack"><button type="button" data-act="go" data-s="T-2">Back to the ledger</button></div>';
  }
  /* ---------- T-4 ---------- */
  function T4() {
    var c = cur(), t = c.team, k = kind(t), l = L(), f = c.final;
    var o = '<p class="eyebrow">T-4 · Final result</p><div class="sheet copper"><h1>Final result</h1>' + num('fcount', 'End cash counted (Rs)', f.counted) +
      num('funsold', 'Unsold lamps sold to the Bank and not yet in that cash', f.unsold) + '<div class="row"><button type="button" class="primary" data-act="final">Work it out</button></div>';
    if (f.counted !== '') {
      var r = E.finalResult(t, c.size, c.entries, f.counted, f.unsold);
      o += '<dl class="kv"><dt>Start cash</dt><dd>' + rs(r.start) + '</dd><dt>End cash</dt><dd>' + rs(r.endCash) + '</dd><dt>Unsold lamps x Rs 100</dt><dd>' + rs(r.salvage) + '</dd>' +
        '<dt>Credit owed to you (unpaid is lost)</dt><dd>' + rs(Math.max(0, l.owedToUs)) + '</dd><dt>Profit</dt><dd class="totbig">' + rs(r.profit) + '</dd>';
      if (k === 'Maker') o += '<dt>End value (start cash + profit)</dt><dd class="totbig">' + rs(r.endValue) + '</dd><dt>Lamps sold to households</dt><dd>' + r.toHouseholds + '</dd>';
      o += '</dl>';
      if (k === 'Maker') o += '<p>Your board objective and its target are on your situation card. Compare these two measures with it and write Met, Partly met or Not met on the Result slip yourselves.</p>';
      else o += '<p>Margin per lamp sold: ' + brands(c.size).map(function (b) { var a = l.avg[b]; return E.BRAND[b] + ' ' + (a.margin === null ? '-' : rs(a.margin)); }).join('; ') + '.</p>';
      o += '<p class="note">Copy these lines onto your Result slip.</p>';
    }
    return o + '</div><div class="stack"><button type="button" data-act="go" data-s="T-2">Back to the ledger</button></div>';
  }
  /* ---------- T-5 / T-6 shoppers ---------- */
  function zonesOf(c) { return E.SIZES[c.size].shopperZones[c.team] || ['C']; }
  function T5() {
    var c = cur(), w = c.wave, zs = zonesOf(c);
    if (!ui.form || ui.form.type !== 'card') ui.form = { type: 'card', zone: zs[0], out: 'bought', brand: 'DY' };
    var f = ui.form;
    var o = '<p class="eyebrow">T-5 · Shopper tally</p><h1>' + esc(E.TEAMS[c.team].name) + '</h1>' + waveTabs(w);
    o += '<label class="chk"><input type="checkbox" id="copies"' + (c.copies ? ' checked' : '') + '> Copies arrived (minus Rs 50 on every card in Waves 3 and 4)</label>';
    o += '<div class="entry"><h3 style="margin-top:0">Add a card</h3><label class="lbl" for="cid">Card ID</label><input type="text" id="cid" value="' + esc(f.id || '') + '" autocomplete="off">';
    if (zs.length > 1) o += '<p class="lbl">Where</p>' + seg('zone', zs.map(function (z) { return [z, E.LOC_NAME[z]]; }), f.zone, 'Where');
    o += '<p class="lbl">Outcome</p>' + seg('out', [['bought', 'Bought'], ['tdw', 'Too dear (waiting)'], ['tdg', 'Too dear (gone)'], ['ns', 'Not on the shelf']], f.out, 'Outcome');
    if (f.out === 'bought') o += '<p class="lbl">Lamp</p>' + brandSeg('brand', brands(c.size), f.brand) + num('cprice', 'Shelf price (Rs)', f.price) + num('cval', 'Card value for that lamp (Rs, as printed)', f.value) +
      '<label class="chk"><input type="checkbox" id="cdeal"' + (f.deal ? ' checked' : '') + '> Deal hunter bonus applied (+Rs 50)</label>';
    o += (ui.err ? '<p class="err" role="alert">' + esc(ui.err) + '</p>' : '') + '<div class="row"><button type="button" class="primary" data-act="addcard">Add card</button></div></div>';
    // totals
    o += '<h2>Wave ' + w + ' totals for the Close</h2><div class="scrollx"><table class="stack-sm"><thead><tr><th>Where</th>' + brands(c.size).map(function (b) { return '<th class="n">' + E.BRAND[b] + '</th>'; }).join('') + '<th class="n">Too dear waiting</th><th class="n">Too dear gone</th><th class="n">Not on the shelf</th></tr></thead><tbody>';
    zs.forEach(function (z) {
      var cs = c.cards.filter(function (x) { return x.wave === w && x.zone === z; });
      var cnt = function (fn) { return cs.filter(fn).length; };
      o += '<tr><td data-l="Where">' + E.LOC_NAME[z] + '</td>' + brands(c.size).map(function (b) { return '<td class="n" data-l="' + E.BRAND[b] + '">' + cnt(function (x) { return x.outcome === 'bought' && x.brand === b; }) + '</td>'; }).join('') +
        '<td class="n" data-l="Too dear waiting">' + cnt(function (x) { return x.outcome === 'tdw'; }) + '</td><td class="n" data-l="Too dear gone">' + cnt(function (x) { return x.outcome === 'tdg'; }) + '</td><td class="n" data-l="Not on the shelf">' + cnt(function (x) { return x.outcome === 'ns'; }) + '</td></tr>';
    });
    o += '</tbody></table></div>';
    var mine = c.cards.map(function (x, i) { return [x, i]; }).filter(function (p) { return p[0].wave === w; });
    o += '<h2>Cards this Wave</h2>' + (mine.length ? '<ul class="loglist">' + mine.map(function (p) {
      var x = p[0], d = x.outcome === 'bought' ? 'Bought ' + E.BRAND[x.brand] + ' at ' + rs(x.price) : x.outcome === 'tdw' ? 'Too dear (waiting)' : x.outcome === 'tdg' ? 'Too dear (gone)' : 'Not on the shelf';
      return '<li><span>' + esc(x.id) + ' · ' + E.LOC_NAME[x.zone] + ' · ' + esc(d) + '</span><button type="button" class="link" data-act="delcard" data-i="' + p[1] + '" aria-label="Remove card ' + esc(x.id) + '">Remove</button></li>'; }).join('') + '</ul>' : '<p class="note">No cards yet.</p>');
    o += '<div class="stack">' + (w < 4 ? '<button type="button" data-act="wave" data-w="' + (w + 1) + '">Next Wave</button>' : '') + '<button type="button" class="primary" data-act="go" data-s="T-6">Surplus (Final close)</button><button type="button" class="quiet" data-act="go" data-s="T-1">Role card</button></div>';
    return o;
  }
  function T6() {
    var c = cur(), sz = c.size;
    var cards = c.cards.map(function (x) { return { outcome: x.outcome, value: x.value, price: x.price, deal: x.deal, copies: c.copies && x.wave >= 3, bus: sz === 30 && x.zone === 'V' }; });
    var s = E.surplus(cards, sz);
    return '<p class="eyebrow">T-6 · Shopper surplus</p><div class="sheet copper"><h1>Money left on bought cards</h1><dl class="kv"><dt>Total money left</dt><dd class="totbig">' + rs(s.sum) + '</dd>' +
      '<dt>Average money left per lamp</dt><dd>' + rs(s.avg) + '</dd><dt>Homes with no lamp</dt><dd>' + s.none + '</dd></dl><p class="note">Write the total on your tally sheet for the Final close.</p></div>' +
      '<div class="stack"><button type="button" data-act="go" data-s="T-5">Back to the tally</button></div>';
  }
  /* ---------- Pahiya helper ---------- */
  function TP() {
    var c = cur(), f = ui.form || {};
    var made = +f.kdmade || 0, q = +f.kdq || 0;
    return '<p class="eyebrow">Teller\'s helper</p><div class="sheet"><h1>Price a Kandeel batch</h1>' + num('kdmade', 'Kandeel lamps made before this batch', f.kdmade) + num('kdq', 'Lamps in this batch', f.kdq) +
      '<div class="row"><button type="button" class="primary" data-act="kdcalc">Work it out</button></div>' + (f.kdq ? '<p class="totbig">' + rs(E.makeCost('KD', made, q)) + '</p><p>Next lamp after this batch costs ' + rs(E.kdCost(made + q + 1)) + '.</p>' : '') +
      '<p class="note">Diyora: Rs 250 a lamp. Tezbatti (90 only): Rs 150. Salvage: Rs 100. Complaint fine: Rs 300.</p></div><div class="stack"><button type="button" data-act="go" data-s="T-1">Role card</button></div>';
  }

  /* ---------- render & events ---------- */
  var SCR = { 'T-0': T0, 'T-1': T1, 'T-2': T2, 'T-3': T3, 'T-4': T4, 'T-5': T5, 'T-6': T6, 'T-P': TP };
  function render(top) {
    if (ui.scr !== 'T-0' && !cur()) ui.scr = 'T-0';
    view.innerHTML = SCR[ui.scr]();
    var c = cur(); ctx.textContent = c ? E.TEAMS[c.team].name + ' · ' + c.size + ' students' : '';
    if (top) { window.scrollTo(0, 0); var h = view.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function isCount(v) { return /^\d+$/.test(v) && +v > 0 && +v <= 200; }
  function isMoney(v) { return /^\d+$/.test(v) && +v >= 0 && +v <= 100000; }
  function addEntry() {
    var c = cur(), f = ui.form, w = c.wave, t = c.team, e = { wave: w };
    ui.err = ''; keepFields(f);
    if (f.type === 'buy' || f.type === 'sell') {
      var q = val('fq'), p = val('fp');
      if (!f.brand) { ui.err = 'Choose the lamp.'; return render(); }
      if (!isCount(q)) { ui.err = 'Type how many lamps, a whole number.'; return render(); }
      if (!isMoney(p) || +p === 0) { ui.err = 'Type the price each in rupees.'; return render(); }
      if (f.type === 'sell' && L().held[f.brand] < +q) { ui.err = 'You hold only ' + L().held[f.brand] + ' ' + E.BRAND[f.brand] + ' lamps.'; return render(); }
      if (f.type === 'sell' && kind(t) === 'Maker' && (f.to || 'trade') === 'trade' && +q % 5 !== 0) { ui.err = 'Makers sell to the trade only in cases of 5.'; return render(); }
      e.type = f.type; e.brand = f.brand; e.q = +q; e.p = +p; e.mode = f.mode || 'cash';
      if (f.type === 'sell') e.to = kind(t) === 'Retailer' ? 'household' : kind(t) === 'Maker' ? (f.to || 'trade') : 'trade';
    } else if (f.type === 'make') {
      var qm = val('fq'); if (!isCount(qm)) { ui.err = 'Type how many lamps you made.'; return render(); }
      if (t === 'KD' && w < 2) { ui.err = 'Kandeel\'s plant starts in Wave 2.'; return render(); }
      if (t === 'TB' && w < 3) { ui.err = 'Tezbatti\'s plant starts in Wave 3.'; return render(); }
      var lim = { DY: E.SIZES[c.size].dyMake, KD: E.SIZES[c.size].kdMake, TB: E.SIZES[c.size].tbMake }[t];
      var madeW = c.entries.filter(function (x) { return x.type === 'make' && x.wave === w; }).reduce(function (a, x) { return a + x.q; }, 0);
      if (madeW + (+qm) > lim) { ui.err = 'You may make at most ' + lim + ' lamps a Wave.'; return render(); }
      e.type = 'make'; e.q = +qm;
    } else if (f.type === 'ticket') {
      if ((f.tk || 'trip') === 'trip') {
        var fr = document.getElementById('ffrom').value, to = document.getElementById('fto').value, fare = E.fare(fr, to);
        if (!fare) { ui.err = 'Moves inside a zone need no ticket.'; return render(); }
        e.type = 'ticket'; e.p = fare; e.label = 'Ticket ' + fr + ' to ' + to;
      } else {
        var qc = val('fq'); if (!isCount(qc)) { ui.err = 'Type how many lamps the courier carried.'; return render(); }
        var z = f.cz || 'C'; e.type = 'ticket'; e.p = E.C.courier[z] * (+qc); e.label = 'Courier, ' + qc + ' to ' + E.LOC_NAME[z];
      }
    } else if (f.type === 'rent') {
      var pr = val('fp'); if (!isMoney(pr) || +pr === 0) { ui.err = 'Type the amount in rupees.'; return render(); }
      e.type = (f.rk || 'rent') === 'fine' ? 'fine' : 'rent'; e.p = +pr;
    } else if (f.type === 'credit') {
      var pc = val('fp'); if (!isMoney(pc) || +pc === 0) { ui.err = 'Type the amount in rupees.'; return render(); }
      e.type = f.ck || 'creditIn'; e.p = +pc;
    }
    c.entries.push(e); saveAll(); ui.msg = 'Added: ' + entryText(e) + '.'; ui.form = null; render();
  }
  function addCard() {
    var c = cur(), f = ui.form || { zone: zonesOf(c)[0], out: 'bought', brand: 'DY' }, id = val('cid');
    ui.err = ''; keepFields(f);
    if (!id) { ui.err = 'Type the card ID from the top of the card.'; return render(); }
    var x = { id: id, wave: c.wave, zone: f.zone || zonesOf(c)[0], outcome: f.out || 'bought' };
    if (x.outcome === 'bought') {
      var p = val('cprice'), v = val('cval');
      if (!isMoney(p) || +p === 0) { ui.err = 'Type the shelf price.'; return render(); }
      if (!isMoney(v) || +v === 0) { ui.err = 'Type the card value for that lamp.'; return render(); }
      x.brand = f.brand || 'DY'; x.price = +p; x.value = +v; x.deal = !!(document.getElementById('cdeal') || {}).checked;
    }
    c.cards.push(x); saveAll(); ui.form = { type: 'card', zone: x.zone, out: x.outcome, brand: x.brand || 'DY' }; render();
  }
  function keepFields(f) { // keep what was typed when the form is drawn again
    ['fq', 'fp', 'cid', 'cprice', 'cval'].forEach(function (id) { var el = document.getElementById(id); if (el) f[{ fq: 'q', fp: 'p', cid: 'id', cprice: 'price', cval: 'value' }[id]] = el.value; });
    var fe = document.getElementById('ffrom'), te = document.getElementById('fto'); if (fe) f.from = fe.value; if (te) f.to = te.value;
    var dl = document.getElementById('cdeal'); if (dl) f.deal = dl.checked;
  }
  function onClick(ev) {
    var b = ev.target.closest ? ev.target.closest('button,[data-act]') : null; if (!b) return;
    var a = b.getAttribute('data-act'), c = cur(); if (!a) return;
    ui.msg = '';
    if (a === 'yes') { pick(b.getAttribute('data-team'), +b.getAttribute('data-size')); ui.choose = false; ui.scr = 'T-1'; return render(true); }
    if (a === 'choose') { ui.choose = true; ui.scr = 'T-0'; return render(true); }
    if (a === 'size') { ui.size = +b.getAttribute('data-size'); return render(); }
    if (a === 'open') { var k = kind(c.team); ui.form = null; ui.err = ''; ui.scr = k === 'Shoppers' ? 'T-5' : k === 'Logistics and bank' ? 'T-P' : 'T-2'; return render(true); }
    if (a === 'clear') { if (window.confirm('Clear every note kept by this page on this phone?')) { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } st = { teams: {}, current: null }; ui = { scr: 'T-0', form: null }; render(true); } return; }
    if (a === 'go') { ui.form = null; ui.err = ''; ui.scr = b.getAttribute('data-s'); return render(true); }
    if (a === 'wave') { c.wave = +b.getAttribute('data-w'); saveAll(); ui.form = null; ui.err = ''; return render(); }
    if (a === 'form') { ui.form = { type: b.getAttribute('data-type') }; if (ui.form.type === 'make' || ui.form.type === 'buy' || ui.form.type === 'sell') ui.form.brand = c.team === 'KD' || c.team === 'TB' || c.team === 'DY' ? (ui.form.type === 'buy' ? '' : c.team) : ''; if (ui.form.type === 'ticket') { ui.form.from = E.TEAMS[c.team].zone; ui.form.to = 'GODOWN'; } ui.err = ''; render(); var f1 = view.querySelector('.entry input, .entry button'); if (f1) f1.focus(); return; }
    if (a === 'fset') {
      var f = ui.form || (ui.form = { type: 'card' });
      keepFields(f);
      f[b.getAttribute('data-k')] = b.getAttribute('data-v'); return render();
    }
    if (a === 'add') return addEntry();
    if (a === 'cancel') { ui.form = null; ui.err = ''; return render(); }
    if (a === 'undo') { var last = c.entries.pop(); saveAll(); ui.msg = last ? 'Removed: ' + entryText(last) + '.' : ''; return render(); }
    if (a === 'count') { var v = val('cnt'); if (!isMoney(v)) { return render(); } c.counted[c.wave] = v; saveAll(); return render(); }
    if (a === 'final') { var fc = val('fcount'), fu = val('funsold'); if (!isMoney(fc)) { c.final.counted = ''; saveAll(); return render(); } c.final.counted = fc; c.final.unsold = /^\d+$/.test(fu) ? fu : ''; saveAll(); return render(); }
    if (a === 'addcard') return addCard();
    if (a === 'delcard') { c.cards.splice(+b.getAttribute('data-i'), 1); saveAll(); return render(); }
    if (a === 'kdcalc') { ui.form = { kdmade: val('kdmade'), kdq: val('kdq') }; return render(); }
  }
  function onChange(ev) {
    var t = ev.target, c = cur();
    if (t.id === 'copies' && c) { c.copies = t.checked; saveAll(); return; }
    if ((t.id === 'ffrom' || t.id === 'fto') && ui.form) { ui.form.from = document.getElementById('ffrom').value; ui.form.to = document.getElementById('fto').value; render(); }
  }
  function onInput(ev) { if (ev.target.id === 'fq' && ui.form && ui.form.type === 'make') { ui.form.q = ev.target.value; var p = view.querySelector('.entry p'); if (p) { var c = cur(), made = L().made[c.team]; p.textContent = 'Cost: ' + rs(E.makeCost(c.team, made, +ev.target.value || 0)) + (c.team === 'KD' ? ' (you have made ' + made + '; the next lamp costs ' + rs(E.kdCost(made + 1)) + ')' : ''); } } }
  function init() {
    view = document.getElementById('view'); ctx = document.getElementById('ctx');
    var h = parseHash(), c = cur();
    if (h.team) { if (c && c.team === h.team && c.size === h.size) ui.scr = 'T-1'; else ui.scr = 'T-0'; }
    else if (c) ui.scr = 'T-1';
    document.addEventListener('click', onClick); document.addEventListener('change', onChange); document.addEventListener('input', onInput);
    window.addEventListener('hashchange', function () { ui.scr = 'T-0'; ui.choose = false; render(true); });
    render();
  }
  window.__ledger = { state: function () { return st; }, ui: function () { return ui; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
