/* SIM-007 The Kirana Ledger: content and rules for the shared engine. Fictional business and figures. Content CC BY-NC-SA 4.0, code MIT. */
(function(root){
  var K = root.KIRANA, P = K.P;
  function R(x){ var a = Math.round(Math.abs(x)); return (x < -0.5 ? '−' : '') + '₹' + a.toLocaleString('en-IN'); }
  function pc(x){ return Math.round(x * 100) + '%'; }
  var TH = {UG:[82000, 75000], PG:[90000, 80000]};
  var IX = {
    'empty-shelves':'<strong>Empty shelves in the busiest month.</strong> You didn’t have enough regular stock to meet festival demand; some customers left without buying.',
    'cash-in-stock':'<strong>Cash locked in stock.</strong> You paid for a bulk order in cash, and now the cash you need for November is sitting on the shelves.',
    'khata-squeeze':'<strong>Profit on paper, cash in the khata.</strong> Credit sales raised your profit, but 40% of that money is still owed to you. Profit is not cash.',
    'credit-premium':'<strong>Bulk buying on expensive credit.</strong> The supplier charged 2% more for 30 days’ credit (about 24% a year), which ate much of the bulk discount.',
    'in-and-out':'<strong>Capital in, drawings out.</strong> You put in ₹1.5 lakh and took ₹40,000 home. Both change capital, not profit: neither appears in the profit and loss account.',
    'prudence':'<strong>Prudence on festival stock.</strong> Unsold gift packs were written down to what they will fetch after the festival (lower of cost and net realisable value). The loss is recognised now, not later.',
    'supplier-funds':'<strong>Suppliers funded your stock.</strong> Trade credit paid for stock that turned into sales before the bill was due: the natural way to fund working capital, if you can bear its cost.',
    'paper-profit':'<strong>Paper profit.</strong> You valued closing stock at selling price. That books a profit on goods you haven’t sold: accounting standards (AS 2 / Ind AS 2) require the lower of cost and net realisable value.',
    'avg-cost':'<strong>Weighted average cost.</strong> With purchase prices rising, average cost gives a slightly higher cost of goods sold and lower profit than FIFO. Neither is “better”: they allocate the same cost differently, and the method must be used consistently.',
    'nothing-to-collect':'<strong>Nothing to collect.</strong> You offered an early-payment discount, but you sell only for cash: there were no debtors.',
    'early-collect':'<strong>Collecting early.</strong> A 2% discount brought half your khata money in now. A small cost bought a big improvement in cash.',
    'stretch':'<strong>Paying the supplier late.</strong> Stretching creditors kept ₹25,000 for a while and cost a ₹1,000 fee, and it still falls due in the first week of November. It also spends your supplier’s goodwill.'
  };
  function tables(m, level){
    var t = [];
    t.push({title:'Trading and profit and loss account, October', note:'Accrual basis: income and expenses belong to the month they relate to, whether or not cash moved.', head:['', 'Amount'], rows:[
      ['Sales: regular goods', R(m.salesReg)]].concat(m.salesGift ? [['Sales: festival gift packs', R(m.salesGift)]] : []).concat(m.salesCold ? [['Sales: cold drinks (new fridge)', R(m.salesCold)]] : []).concat([
      ['Less cost of goods sold' + (m.writeDown ? ' (incl. write-down of unsold gift packs ' + R(m.writeDown) + ')' : '') + (m.paper ? ' (reduced by stock valued at selling price ' + R(m.paper) + ')' : ''), R(-m.cogs)],
      Object.assign(['Gross profit', R(m.gross)], {tot:true}),
      ['Rent', R(-P.rent)], ['Helper’s salary', R(-P.salary)], ['Electricity (bill arrives in November)', R(-P.power)]]).concat(
      m.bonus ? [['Festival bonus to helper', R(-m.bonus)]] : []).concat(m.interest ? [['Interest on bank loan', R(-m.interest)]] : []).concat(
      m.prov ? [['Provision for doubtful debts (3% of khata)', R(-m.prov)]] : []).concat(m.fees ? [['Card fees', R(-m.fees)]] : []).concat(
      [['Depreciation' + (m.salesCold ? ' (furniture and fridge)' : ' (furniture)'), R(-m.dep)]]).concat(m.discAllowed ? [['Discount allowed for early payment', R(-m.discAllowed)]] : []).concat(
      m.lateFee ? [['Late-payment fee', R(-m.lateFee)]] : []).concat([Object.assign(['Net profit', R(m.profit)], {tot:true})])});
    t.push({title:'Balance sheet, 1 November', note:'It balances: what the store owns equals what it owes to others plus what it owes to the owner.', head:['', 'Amount'], rows:[
      ['Cash', R(m.cash)], ['Debtors (khata), net of provision', R(m.debtors)], ['Closing stock', R(m.stock)], ['Furniture' + (m.salesCold ? ' and fridge' : '') + ', net of depreciation', R(m.fixed)],
      Object.assign(['Total assets', R(m.assets)], {tot:true}),
      ['Creditors (suppliers)', R(m.creditors)], ['Outstanding electricity bill', R(m.outstanding)], ['Bank loan', R(m.loan)],
      ['Capital: opening ' + R(P.open.capital) + (m.introduced ? ' + introduced ' + R(m.introduced) : '') + ' + profit ' + R(m.profit) + (m.drawings ? ' − drawings ' + R(m.drawings) : ''), R(m.capital)],
      Object.assign(['Total liabilities and capital', R(m.liab)], {tot:true})]});
    return t;
  }
  root.SIM = {
    id:'SIM-007', title:'The Kirana Ledger', tag:'Financial Accounting · Accrual, final accounts and working capital', version:'1.0', resultTag:'Mehta General Store, October',
    intro:'<p>You keep the books, and make the calls, at <strong>Mehta General Store</strong>, a kirana shop in Bhopal, for <strong>October</strong>: the festival month, when customers want far more than usual. Sales at full shelves could reach about <strong>₹4.5 lakh</strong>.</p><p>On 1 October the store has ₹40,000 cash, stock costing ₹1.5 lakh, furniture worth ₹1 lakh, and owes suppliers ₹50,000 from September. In the first week of November it will need cash for rent, salary, the electricity bill, any loan instalment or supplier dues, and about ₹50,000 to restock.</p><p>At the end you see the month’s profit and loss account and the 1 November balance sheet, built from your decisions.</p>',
    levels:{UG:'Four owner decisions flow into the books: funding, buying, selling terms and the owner’s own spending. Accrual vs cash, capital vs revenue items, drawings, prudence.', PG:'Adds how closing stock is valued and an end-of-month working-capital move. Inventory valuation (FIFO, weighted average, AS 2), liquidity ratios, the cash conversion cycle.'},
    minutes:{UG:'25–35 min', PG:'35–45 min'},
    tierLine:{UG:'Tiers (UG): top = net profit ≥ ₹82,000 with cash covering November’s needs at least 1.2 times and shelves stocked · sound = profit ≥ ₹75,000 and November covered · a cash cover below 1.0 means you cannot pay what falls due.', PG:'Tiers (PG): top = net profit ≥ ₹90,000 with cash covering November’s needs at least 1.2 times, shelves stocked and stock valued correctly · sound = profit ≥ ₹80,000 and November covered.'},
    verdicts:['Healthy and Liquid', 'Sound Month', 'Profitable but Short of Cash', 'Paper Profit', 'Empty Shelves', 'Cash-Safe, Profit-Thin', 'Thin and Tight'],
    levers:[
      {id:'fund', title:'Funding the festival stock-up', tag:'Sources of finance', context:'<p>You need to buy stock for the festival rush, and you only have ₹40,000 in cash. Where does the money come from?</p>', opts:[
        {k:'A', t:'The owner puts in ₹1.5 lakh', d:'Mr Mehta adds his own savings to the business as capital.'},
        {k:'B', t:'A ₹1.5 lakh bank loan', d:'12% a year, so ₹1,500 interest a month; repayable in monthly instalments of ₹15,000 from November.'},
        {k:'C', t:'30 days’ credit from suppliers', d:'Pay nothing now; pay for this month’s stock in November. Suppliers charge 2% more for credit.'}]},
      {id:'buy', title:'How much stock to buy', tag:'Inventory', context:'<p>Festival demand needs more stock than the ₹1.5 lakh on the shelves. Some stock always stays on display: you can sell about 85% of what you hold.</p>', opts:[
        {k:'A', t:'₹2.5 lakh of regular stock', d:'A normal festival top-up.'},
        {k:'B', t:'₹4 lakh in bulk, 4% discount', d:'Costs ₹3.84 lakh. More stock than you are likely to sell this month.'},
        {k:'C', t:'₹2.4 lakh regular plus ₹80,000 of festival gift packs', d:'Gift packs earn a 30% margin (regular goods: 20%), but about a third may not sell, and after the festival they fetch half price.'}]},
      {id:'terms', title:'How customers pay', tag:'Credit sales and receivables', context:'<p>Many regulars ask to “write it in the khata” and pay later.</p>', opts:[
        {k:'A', t:'Cash and UPI only', d:'No credit. Every sale is cash in hand.'},
        {k:'B', t:'Khata credit for regulars', d:'Sales rise about 20%; about 40% of sales are on credit, settled next month. About 3% of khata may never be paid.'},
        {k:'C', t:'Cash, UPI and cards', d:'Sales rise about 8%; the bank charges a 1% fee on all sales through the machine.'}]},
      {id:'owner', title:'The owner’s own decision', tag:'Capital vs revenue', context:'<p>Mr Mehta wants to do one thing with the business’s money this month.</p>', opts:[
        {k:'A', t:'Take ₹40,000 home for the family', d:'For household festival expenses.'},
        {k:'B', t:'Buy a ₹60,000 display fridge', d:'For cold drinks: about ₹15,000 of extra sales a month at a 25% margin. Lasts about 10 years.'},
        {k:'C', t:'Pay the helper a ₹10,000 festival bonus', d:'A thank-you for the busiest month of the year.'}]},
      {id:'val', title:'Valuing closing stock', tag:'Inventory valuation', levels:['PG'], context:'<p>Purchase prices rose about 6% this month, so October’s stock cost more than September’s. At month end you must put a value on the stock left on the shelves.</p>', opts:[
        {k:'A', t:'First in, first out (FIFO)', d:'Assume the oldest (cheaper) stock was sold first; closing stock is at the newer prices.'},
        {k:'B', t:'Weighted average cost', d:'Value all units at the average cost of everything available this month.'},
        {k:'C', t:'At selling price', d:'Value it at what customers will pay for it: “that’s what it’s worth to us”.'}]},
      {id:'act', title:'One move before the month closes', tag:'Working capital management', levels:['PG'], context:'<p>On 31 October you can make one more move to improve November’s cash.</p>', opts:[
        {k:'A', t:'Ask khata customers to pay early, 2% off', d:'Half of them will pay now if offered 2% off.'},
        {k:'B', t:'Pay ₹25,000 of September’s supplier bill late', d:'Keep the cash 15 days longer. The supplier charges a ₹1,000 late fee and the amount is due in the first week of November.'},
        {k:'C', t:'Do nothing', d:'Close the month as it stands.'}]}
    ],
    model:function(c, level){
      var r = K.sim(c, level), m = r.m, t = TH[level], v, ids = r.ix.map(function(i){ return i.id; });
      var paper = m.paper > 0, clean = m.stockout <= 0.08 && !paper;
      if (m.profit >= t[0] && m.cover >= 1.2 && clean) v = [1, 'Healthy and Liquid', 'Profitable, stocked for the rush, and able to pay every November bill with room to spare.'];
      else if (m.profit >= t[1] && m.cover >= 1 && clean) v = [2, 'Sound Month', 'A good month on both counts. One decision cost you profit or cash: find it in “What if?”.'];
      else if (paper) v = [4, 'Paper Profit', 'The profit includes gains on stock you haven’t sold. An auditor would reverse it.'];
      else if (m.profit >= t[1] && m.cover < 1) v = [3, 'Profitable but Short of Cash', 'The books show a good profit, but you can’t pay what falls due in early November.'];
      else if (m.stockout > 0.08) v = [5, 'Empty Shelves', 'You ran short of regular stock in the busiest month of the year.'];
      else if (m.cover >= 1) v = [6, 'Cash-Safe, Profit-Thin', 'November is covered, but costs or funding choices ate the festival profit.'];
      else v = [7, 'Thin and Tight', 'Low profit and not enough cash for November.'];
      var score = m.profit - (m.cover < 1 ? 50000 : 0) - (paper ? 100000 : 0) - m.stockout * 200000;
      var kp = [['Net profit', R(m.profit), m.profit < 0 ? 'neg' : 'pos'], ['Cash on 1 November', R(m.cash), m.cash < 0 ? 'neg' : ''], ['Cash needed, first week of November', R(m.dues)],
        ['Cash cover', m.cover.toFixed(2) + '×', m.cover < 1 ? 'neg' : 'pos'], ['Gross margin', pc(m.gm)], ['Demand you couldn’t serve', pc(m.stockout), m.stockout > 0.08 ? 'neg' : '']];
      if (level === 'PG') kp.push(['Current ratio', m.cr.toFixed(2)], ['Quick ratio', m.qr.toFixed(2)]);
      return {score:score, m:m, verdict:{rank:v[0], title:v[1], line:v[2]}, chips:[['Profit', m.profit >= t[0] ? 'Top' : m.profit >= t[1] ? 'Sound' : 'Thin'], ['November cash', m.cover >= 1.2 ? 'Comfortable' : m.cover >= 1 ? 'Just enough' : 'Short'], ['Shelves', m.stockout > 0.08 ? 'Ran short' : 'Stocked']],
        kpis:kp, tables:tables(m, level), interactions:r.ix.map(function(i){ return {id:i.id, bad:i.bad, t:IX[i.id]}; })};
    },
    compare:[{l:'Net profit', get:function(r){ return r.m.profit; }, fmt:R}, {l:'Cash on 1 Nov', get:function(r){ return r.m.cash; }, fmt:R}, {l:'Cash cover', get:function(r){ return r.m.cover; }, fmt:function(x){ return x.toFixed(2) + '×'; }}],
    why:{
      fund:{concept:'sources of finance', opts:{
        A:'<strong>Owner’s capital</strong> costs nothing in interest and needs no repayment, so it protects cash. It is not income: it goes to the capital account, not the profit and loss account.',
        B:'A <strong>loan</strong> is a liability. Interest is an expense (it cuts profit); the instalment is a repayment of the liability (it cuts cash, not profit). Both press on November’s cash.',
        C:'<strong>Trade credit</strong> funds stock until it is sold. Here it costs 2% for 30 days, about 24% a year: dearer than the bank. Creditors rise on the balance sheet.'}},
      buy:{concept:'inventory and working capital', opts:{
        A:'Enough stock to meet most festival demand without tying up extra cash.',
        B:'A <strong>bulk discount</strong> lowers cost per unit, but unsold stock is cash sitting on the shelf. Closing stock is an asset, not an expense: it doesn’t cut profit, it cuts cash.',
        C:'Higher-margin seasonal goods, but the regular range runs short, and unsold packs must be written down to <strong>net realisable value</strong> (prudence).'}},
      terms:{concept:'credit sales, debtors and the accrual principle', opts:{
        A:'Every rupee of sales is cash. Profit and cash move together.',
        B:'<strong>Credit sales are sales</strong> when made (accrual), so profit rises now; the cash arrives later, as <strong>debtors</strong>. A <strong>provision for doubtful debts</strong> recognises the expected loss now.',
        C:'More sales without credit risk, at the price of a fee on every sale. A small expense for more cash revenue.'}},
      owner:{concept:'capital vs revenue items, and drawings', opts:{
        A:'<strong>Drawings</strong> are not an expense: they reduce capital and cash, not profit. A business can be profitable and still be drained by drawings.',
        B:'<strong>Capital expenditure</strong>: the fridge is an asset. Only its <strong>depreciation</strong> (₹500 a month) is charged to profit, while it earns extra gross profit every month.',
        C:'<strong>Revenue expenditure</strong>: the bonus is an expense of the month and cuts profit and cash in full.'}},
      val:{concept:'inventory valuation (AS 2 / Ind AS 2)', opts:{
        A:'<strong>FIFO</strong>: when prices rise, the cheaper old stock goes to cost of goods sold, so profit is slightly higher and closing stock reflects current prices.',
        B:'<strong>Weighted average</strong>: smooths price changes; profit slightly lower than FIFO when prices rise. Both are allowed; consistency matters.',
        C:'Not allowed. Stock is valued at the <strong>lower of cost and net realisable value</strong>. Selling price books profit before the sale: the classic way profits are overstated.'}},
      act:{concept:'working capital management', opts:{
        A:'A <strong>cash discount</strong> is an expense, but turning debtors into cash shortens the cash cycle. Worth it only if you have debtors.',
        B:'<strong>Stretching creditors</strong> delays cash out, but the bill is still due, the fee is a cost, and the supplier relationship suffers.',
        C:'No action: fine when cash is comfortable; costly when it isn’t.'}}
    },
    teach:{
      objective:'Students see how ordinary business decisions become entries, and how the same month produces a profit figure and a cash figure that can tell very different stories. PG students add inventory valuation and working-capital management.',
      los:['Prepare (read) a trading and profit and loss account and a balance sheet from a month’s decisions.', 'Explain the accrual principle: why profit and cash differ (credit sales, outstanding expenses, stock, depreciation).', 'Classify items correctly: capital vs revenue expenditure; drawings vs expenses; capital vs liabilities.', 'Apply prudence: provision for doubtful debts and writing stock down to net realisable value.', 'PG: Compare FIFO and weighted average, and explain why stock may never be valued at selling price.', 'PG: Use current and quick ratios and the cash cycle to judge liquidity.'],
      courses:['Financial Accounting (B.Com, BBA): final accounts, accrual, capital vs revenue', 'Corporate Accounting / Accounting for Managers (MBA): inventory valuation, AS 2 / Ind AS 2', 'Financial Management: working capital, liquidity ratios', 'Entrepreneurship and small-business management'],
      session:{UG:{total:'60 minutes', steps:[['0–10 min', 'Ask: “Can a shop make a profit and still run out of money?” Take a show of hands. Hand out the student brief.'], ['10–40 min', 'Play solo or in pairs. Students should read the P&L and balance sheet on the result screen carefully.'], ['40–55 min', 'Debrief questions 1–6. Put two results on the board: the highest profit and the highest cash. Are they the same student?'], ['55–60 min', 'Reflection as homework.']]},
        PG:{total:'75 minutes', steps:[['0–10 min', 'Same opening; add: “Who decides what stock is worth?”'], ['10–50 min', 'Play. Ask pairs to try the valuation lever both ways in What-if.'], ['50–70 min', 'Debrief questions 1–9. Compute the current and quick ratios for two results on the board.'], ['70–75 min', 'Reflection.']]}},
      levers:{
        fund:{purpose:'Separates the three ways a small business finances stock and shows how each lands in the books: capital account, loan liability or creditors.', learning:['Capital introduced is not income and never appears in the P&L.', 'Interest is an expense; loan repayment is not, but it uses cash.', 'Trade credit is a real cost when it carries a premium: annualise it.'], ask:['Which funding choice gave the highest profit? The most cash? Why aren’t they the same?', 'What is 2% for 30 days as an annual rate?']},
        buy:{purpose:'Shows that buying stock is not an expense: unsold stock moves from cash to closing stock, an asset.', learning:['Closing stock reduces cost of goods sold; it is why profit is not “purchases minus sales”.', 'Bulk discounts raise profit per unit and can still create a cash crisis.', 'Prudence: unsold seasonal goods are written down to what they will realise.'], ask:['Did the bulk buy raise profit? Did it raise cash? Explain the difference using the balance sheet.', 'Where does the gift-pack write-down appear, and why now rather than in November?']},
        terms:{purpose:'The clearest illustration of accrual: credit sales raise profit at once and cash only later.', learning:['Sales are recognised when made, not when paid.', 'Debtors are an asset; a provision for doubtful debts recognises expected losses now.', 'Growth on credit consumes cash: the more you sell on credit, the more working capital you need.'], ask:['Your khata raised sales by about 20%. Why did your cash fall?', 'How is the provision for doubtful debts different from a bad debt?']},
        owner:{purpose:'Three options, three classifications: drawings, capital expenditure and revenue expenditure.', learning:['Drawings reduce capital and cash, never profit.', 'Capital expenditure becomes an asset and is charged to profit gradually through depreciation.', 'Revenue expenditure is charged to profit in full in the month it relates to.'], ask:['Which option cut profit the most? Which cut cash the most?', 'Why is the fridge on the balance sheet and the bonus in the P&L?']},
        val:{purpose:'Shows that reported profit depends on an accounting policy, within limits set by standards.', learning:['When prices rise, FIFO gives a higher profit and a higher closing stock than weighted average.', 'Both are acceptable; switching between them to manage profit is not.', 'Valuing stock at selling price is never allowed: it recognises profit before the sale.'], ask:['How much did FIFO vs weighted average change profit? Did it change cash at all?', 'Why do accounting standards insist on the lower of cost and NRV?']},
        act:{purpose:'Introduces the cash conversion cycle: speeding up collections, slowing payments, and the cost of each.', learning:['A cash discount is a price paid for faster cash; worth it when cash is short.', 'Stretching creditors is borrowing from suppliers without asking, with a cost in fees and goodwill.', 'Liquidity tools only work on the balances you have: no debtors, nothing to collect.'], ask:['Compute your current and quick ratios. Which matters more for a kirana store, and why?', 'What is the annual cost of a 2% discount for paying 30 days early?']}
      },
      interactions:[
        {id:'cash-in-stock', name:'Cash locked in stock', when:'Bulk buy and November cash cover below 1', lesson:'Profitable inventory decisions can still create a liquidity crisis.'},
        {id:'khata-squeeze', name:'Profit on paper, cash in the khata', when:'Khata credit and cash cover below 1', lesson:'Accrual profit vs cash: credit growth consumes working capital.'},
        {id:'credit-premium', name:'Bulk buying on expensive credit', when:'Supplier credit with the bulk buy', lesson:'Compare the cost of finance with the discount it buys.'},
        {id:'supplier-funds', name:'Suppliers funded your stock', when:'Supplier credit, no bulk buy, November covered', lesson:'Trade credit matched to stock that sells within the credit period.'},
        {id:'empty-shelves', name:'Empty shelves', when:'More than 8% of demand unmet', lesson:'Under-stocking in peak season loses sales.'},
        {id:'in-and-out', name:'Capital in, drawings out', when:'Owner’s capital and drawings together', lesson:'Neither touches profit; both change capital.'},
        {id:'prudence', name:'Prudence on festival stock', when:'Gift packs bought', lesson:'Write stock down to NRV when it will fetch less than cost.'},
        {id:'paper-profit', name:'Paper profit', when:'PG: stock valued at selling price', lesson:'Unrealised profit is not profit; lower of cost and NRV.'},
        {id:'avg-cost', name:'Weighted average cost', when:'PG: weighted average chosen', lesson:'Policy choice changes reported profit slightly, not cash.'},
        {id:'early-collect', name:'Collecting early', when:'PG: early-payment discount with khata debtors', lesson:'Cash discounts shorten the cash cycle.'},
        {id:'nothing-to-collect', name:'Nothing to collect', when:'PG: early-payment discount with no credit sales', lesson:'Working-capital tools depend on the balances you hold.'},
        {id:'stretch', name:'Paying the supplier late', when:'PG: late payment chosen', lesson:'Stretching creditors has costs beyond the fee.'}
      ],
      bestWhy:{UG:'The owner’s capital funds a bulk buy, so the discount is earned without interest, a credit premium or a cash crisis. Cards lift sales without khata risk. The fridge is capital expenditure that earns more than its depreciation. Note that the highest profit in the whole simulation comes from bulk buying plus khata, but that path cannot pay November’s bills: the central lesson.', PG:'At PG the khata becomes the best selling option, because the early-payment discount turns half of it into cash at the end of the month. FIFO and weighted average both reach the top verdict (FIFO reports about ₹600 more profit, with no difference in cash); valuing stock at selling price never does.'},
      debrief:['Who had the highest profit? Who had the most cash on 1 November? Explain the gap using three items from the balance sheet.', 'Find one item that reduced cash but not profit, and one that reduced profit but not cash.', 'Mr Mehta put ₹1.5 lakh in and took ₹40,000 out. Where do these appear? Why not in the P&L?', 'Why does the electricity bill appear in October’s P&L when it will be paid in November?', 'What is the 3% provision for, and why is it charged now?', 'Which decision created the biggest difference between profit and cash in your result?', 'PG: How much did FIFO vs weighted average change profit? Cash?', 'PG: Compute and interpret your current and quick ratios.', 'PG: Rank the three working-capital moves by cost. When is each the right one?'],
      mistakes:['Treating capital introduced or a loan received as income.', 'Treating drawings as an expense.', 'Treating all purchases as cost of goods sold, ignoring closing stock.', 'Assuming profit equals the increase in cash.', 'PG: thinking FIFO is “more profitable” in an economic sense.'],
      reality:'Most small Indian retailers run a khata, and many fail not from losses but from cash tied up in credit and stock. Ask students to talk to one shopkeeper near campus: how much is outstanding in their khata, how many days of stock they hold, and how long their suppliers give them to pay. Then estimate the shop’s cash cycle.',
      model:'<p>Opening (1 Oct): cash ₹40,000; stock ₹1,50,000 at cost (worth ₹1,59,000 at October’s prices, which are 6% higher); furniture ₹1,00,000; creditors ₹50,000 (paid in October); capital ₹2,40,000. Regular demand at full shelves: ₹4.5 lakh of sales at a 20% gross margin, ×1.20 with khata or ×1.08 with cards; at most 85% of regular stock can be sold. Gift packs: 30% margin, 65% sell, the rest written down to half their selling price. Fridge: ₹15,000 of cold-drink sales at a 25% margin, depreciation ₹500 a month. Expenses: rent ₹15,000 and salary ₹12,000 (cash), electricity ₹3,000 (outstanding), furniture depreciation ₹833. Loan: 12% a year; first instalment ₹15,000 in November. Supplier credit: +2% on all purchases, half due in the first week of November. Khata: 40% of sales on credit, 3% provision. Cards: 1% fee on all sales. November needs = rent + salary + electricity + any instalment + supplier dues + ₹50,000 to restock; cash cover = cash on 1 Nov ÷ November needs. Cost of goods sold is FIFO at UG.</p><p><strong>PG:</strong> weighted average = (opening cost + purchases) ÷ (opening + purchases at current prices); selling-price valuation adds 25% (regular) or 43% (gift packs) to closing stock. Early collection: half of khata paid at 2% discount. Late payment: ₹25,000 of September’s bill deferred, ₹1,000 fee, due in November.</p>',
      reading:['Any Financial Accounting text (e.g., Maheshwari & Maheshwari; Tulsian): final accounts with adjustments.', 'ICAI. <em>Ind AS 2 / AS 2: Valuation of Inventories</em>.', 'Any Financial Management text: chapters on working capital and liquidity ratios.']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
