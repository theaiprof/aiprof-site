/* SIM-007 The Kirana Ledger: double-entry model of one festival month at a kirana store. Fictional figures. MIT licence. */
(function(root){
  var P = {
    open:{cash:40000, stockCost:150000, stockList:159000, furniture:100000, creditors:50000, capital:240000}, restock:50000,
    fund:{A:{n:'Owner adds capital', cap:150000}, B:{n:'Bank loan', loan:150000, rate:0.12, emi:15000}, C:{n:'Supplier credit', premium:1.02}},
    buy:{A:{n:'Normal stock-up', list:250000, disc:1, gift:0}, B:{n:'Bulk buy', list:400000, disc:0.96, gift:0}, C:{n:'Normal plus festival gift packs', list:240000, disc:1, gift:80000}},
    demand:450000, margin:0.20, shelf:0.85,
    terms:{A:{n:'Cash and UPI only', mult:1}, B:{n:'Khata credit for regulars', mult:1.2, credit:0.4, prov:0.03}, C:{n:'Cash, UPI and cards', mult:1.08, fee:0.01}},
    rent:15000, salary:12000, power:3000, furnDep:833,
    gift:{margin:0.30, sell:0.65, nrv:0.5}
  };
  function r0(x){ return Math.round(x); }
  function sim(c, level){
    var o = P.open, f = P.fund[c.fund], b = P.buy[c.buy], t = P.terms[c.terms], pg = level === 'PG';
    var val = pg ? c.val : 'A', act = pg ? c.act : 'C', ix = [];
    var credit = c.fund === 'C', prem = credit ? f.premium : 1;
    // purchases
    var Lreg = b.list, Creg = b.list * b.disc * prem, Cgift = b.gift * prem, purchases = Creg + Cgift;
    // regular sales (in list-cost units), limited by stock that can be sold
    var D = P.demand * (1 - P.margin) * t.mult, avail = o.stockList + Lreg, s = Math.min(D, P.shelf * avail);
    var salesReg = s / (1 - P.margin), stockout = Math.max(0, D - s) / D;
    var oRatio = o.stockCost / o.stockList, nRatio = Creg / Lreg, cogsReg;
    if (val === 'B') cogsReg = s * (o.stockCost + Creg) / (o.stockList + Lreg);
    else cogsReg = Math.min(s, o.stockList) * oRatio + Math.max(0, s - o.stockList) * nRatio;
    var closeReg = o.stockCost + Creg - cogsReg;
    // festival gift packs
    var giftSold = Cgift * P.gift.sell, salesGift = giftSold / (1 - P.gift.margin), closeGift = Cgift - giftSold;
    var nrv = (b.gift ? (b.gift * (1 - P.gift.sell)) / (1 - P.gift.margin) * P.gift.nrv : 0), writeDown = Math.max(0, closeGift - nrv);
    // fridge (owner B): cold drinks bought and sold in the month for cash
    var fridge = c.owner === 'B', salesCold = fridge ? 15000 : 0, cogsCold = fridge ? 11250 : 0;
    var paper = val === 'C' ? closeReg * (1 / (1 - P.margin) - 1) + (closeGift - writeDown) * (1 / (1 - P.gift.margin) - 1) : 0;
    var sales = salesReg + salesGift + salesCold, cogs = cogsReg + giftSold + cogsCold + writeDown - paper;
    var gross = sales - cogs;
    // expenses
    var interest = c.fund === 'B' ? f.loan * f.rate / 12 : 0;
    var creditSales = t.credit ? (salesReg + salesGift) * t.credit : 0;
    var prov = t.credit ? creditSales * t.prov : 0, fees = t.fee ? sales * t.fee : 0;
    var bonus = c.owner === 'C' ? 10000 : 0, dep = P.furnDep + (fridge ? 500 : 0);
    var collected = 0, discAllowed = 0, lateFee = 0, stretch = 0;
    if (act === 'A' && creditSales){ collected = creditSales * 0.5 * 0.98; discAllowed = creditSales * 0.5 * 0.02; }
    if (act === 'B'){ stretch = 25000; lateFee = 1000; }
    var expenses = P.rent + P.salary + P.power + interest + prov + fees + bonus + dep + discAllowed + lateFee;
    var profit = gross - expenses;
    // cash
    var cash = o.cash + (f.cap || 0) + (f.loan || 0) - (credit ? 0 : purchases) - (o.creditors - stretch)
      + (sales - creditSales) + collected - P.rent - P.salary - interest - fees - bonus - lateFee - (c.owner === 'A' ? 40000 : 0) - (fridge ? 60000 : 0) - cogsCold;
    // cold drinks are paid in cash: cogsCold subtracted above; sales cash includes them
    var debtorsGross = creditSales - (collected + discAllowed), debtors = debtorsGross - prov;
    var stock = closeReg + closeGift - writeDown + paper, fixed = o.furniture - P.furnDep + (fridge ? 60000 - 500 : 0);
    var creditors = (credit ? purchases : 0) + stretch, outstanding = P.power, loan = f.loan || 0;
    var capital = o.capital + (f.cap || 0) + profit - (c.owner === 'A' ? 40000 : 0);
    var assets = cash + debtors + stock + fixed, liab = creditors + outstanding + loan + capital;
    var dues = P.rent + P.salary + P.power + (loan ? f.emi : 0) + stretch + (credit ? purchases * 0.5 : 0) + P.restock;
    var cover = cash / dues;
    var curA = cash + debtors + stock, curL = creditors + outstanding + loan;
    var m = {sales:sales, cogs:cogs, gross:gross, expenses:expenses, profit:profit, cash:cash, dues:dues, cover:cover, debtors:debtors, stock:stock, fixed:fixed,
      creditors:creditors, outstanding:outstanding, loan:loan, capital:capital, assets:assets, liab:liab, stockout:stockout, writeDown:writeDown, gm:gross / sales,
      cr:curA / curL, qr:(cash + debtors) / curL, wc:curA - curL, salesReg:salesReg, salesGift:salesGift, salesCold:salesCold, cogsReg:cogsReg, giftSold:giftSold, cogsCold:cogsCold,
      interest:interest, prov:prov, fees:fees, bonus:bonus, dep:dep, discAllowed:discAllowed, lateFee:lateFee, purchases:purchases, drawings:c.owner === 'A' ? 40000 : 0,
      introduced:f.cap || 0, closeReg:closeReg, closeGift:closeGift, paper:paper};
    // interactions
    if (stockout > 0.08) ix.push({id:'empty-shelves', bad:true});
    if (c.buy === 'B' && cover < 1) ix.push({id:'cash-in-stock', bad:true});
    if (c.terms === 'B' && cover < 1) ix.push({id:'khata-squeeze', bad:true});
    if (credit && c.buy === 'B') ix.push({id:'credit-premium', bad:true});
    if (c.fund === 'A' && c.owner === 'A') ix.push({id:'in-and-out', bad:false});
    if (c.buy === 'C') ix.push({id:'prudence', bad:false});
    if (credit && c.buy !== 'B' && cover >= 1) ix.push({id:'supplier-funds', bad:false});
    if (pg){
      if (val === 'C') ix.push({id:'paper-profit', bad:true});
      if (val === 'B') ix.push({id:'avg-cost', bad:false});
      if (act === 'A' && !t.credit) ix.push({id:'nothing-to-collect', bad:true});
      if (act === 'A' && t.credit) ix.push({id:'early-collect', bad:false});
      if (act === 'B') ix.push({id:'stretch', bad:true});
    }
    return {m:m, ix:ix};
  }
  root.KIRANA = {P:P, sim:sim};
})(typeof window !== 'undefined' ? window : globalThis);
