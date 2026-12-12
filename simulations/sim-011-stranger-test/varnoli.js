/* SIM-011: shared public content. The company card (spec S05 5.1), the desk definitions (S05 5.4)
   and the three real cases told in the debrief (S08, checked facts). No dilemma text lives here. */
(function (root) {
  'use strict';
  var company =
    '<h3 style="margin-top:0">VARNOLI DAIRY GROUP, PUNE</h3>' +
    '<p class="note"><em>An invented company. All figures are illustrative.</em></p>' +
    '<p><b>Who we are.</b> Founded in 1994 as one milk chilling centre near Pune. Today a family-controlled group with three businesses. The founder is the chairman.</p>' +
    '<div class="tbl"><table><tr><th>Business</th><th>What it does</th><th>Revenue FY2026</th></tr>' +
    '<tr><td>Varnoli Milk</td><td>Buys milk from <b>70,000 small farmers</b> in 9 districts of western Maharashtra, about <b>7 lakh litres a day</b>, through <b>2,000 village collection agents</b>. Plants at Satara and Shirur. Sells pouch milk, curd, paneer, ghee, lassi and kulfi in Pune, Mumbai and Nashik.</td><td>Rs 1,650 crore</td></tr>' +
    '<tr><td>Varnoli Agri Inputs</td><td>Cattle feed, mineral mix and vet services, sold mostly to our own farmers.</td><td>Rs 370 crore</td></tr>' +
    '<tr><td>Varnoli Cold Chain</td><td>400 refrigerated trucks and 12 depots. Moves all Varnoli milk, and earns from outside customers too. Trucks run at 85 to 90% in April to June and 55% in the monsoon.</td><td>Rs 80 crore from outside customers</td></tr></table></div>' +
    '<p><b>Group numbers.</b> Revenue Rs 2,100 crore. EBITDA Rs 200 crore (9.5%). Net debt Rs 420 crore, which is 2.1 times EBITDA. Cash Rs 110 crore.</p>' +
    '<p><b>Farmers.</b> We pay farmers about Rs 41 a litre, every 10 days, straight into their bank accounts. About 55 paise of each rupee a consumer spends on Varnoli milk products reaches our farmers. Two private rivals pay every 15 days, and in some villages offer Rs 1 a litre more. 9% of our farmers left us last year.</p>' +
    '<p><b>Owners.</b> The founder’s family 64%. A private equity fund 20%; it wants a stock market listing (IPO) in 2029 and has told the board it wants net debt below 2 times EBITDA. Employees and others 16%.</p>' +
    '<p><b>Market.</b> Packaged milk in Pune and Mumbai grows about 7% a year. Premium and app-based (D2C) brands grow faster. Our brand is well known in western Maharashtra and almost unknown elsewhere.</p>' +
    '<p><b>Our people you will hear from.</b> Chief Financial Officer (CFO). Head of Varnoli Milk. CEO of Varnoli Cold Chain. Head of Varnoli Agri Inputs. Head of Quality. Satara plant head. Head of Procurement. Head of Marketing. Head of Strategy.</p>';
  var roles =
    '<h3>Team roles (one each, five people)</h3><ul class="list">' +
    '<li><b>Chair.</b> Keeps time. Has the final say if the team is split. Signs the sealed envelopes.</li>' +
    '<li><b>Scribe.</b> Writes the Mission Card and the Manager Sheet. Writes only what the team agrees.</li>' +
    '<li><b>Reader.</b> In the sealed-call minutes, makes sure every dilemma is read and summarised in the split reading. Reads the stranger’s card aloud before each decision.</li>' +
    '<li><b>Phone keeper.</b> Runs the team phone. Enters calls as they are made.</li>' +
    '<li><b>Runner.</b> Counts words. Passes and returns cards, sheets and envelopes. Tapes the cards on the Mission Wall.</li>' +
    '<li>Rule: the Chair speaks last on every decision.</li></ul>';
  var desks =
    '<p><b>Corporate (C):</b> decides which businesses the group is in, moves money between them, or puts the whole group’s name, money or future at stake. Usually large, long, hard to undo. Owner: the board.</p>' +
    '<p><b>Business (B):</b> decides how one business competes and deals with its customers, suppliers and rivals. Medium term, moderate cost. Owner: that business’s head.</p>' +
    '<p><b>Functional (F):</b> decides how one function (finance, marketing, operations, people, procurement) carries out its business’s plan. Short term, concrete, easy to undo. Owner: the function head.</p>';
  var maggi = [
    'In May 2015, food safety officials in Uttar Pradesh reported that samples of Maggi noodles had lead above the permitted 2.5 parts per million. The packets that started the inquiry showed 17.2. Tests also found MSG, though the pack said “No added MSG”.',
    'On 5 June 2015 the Food Safety and Standards Authority of India (FSSAI) ordered all nine approved variants of Maggi instant noodles withdrawn, calling them unsafe. That week Nestle India pulled Maggi from shelves across India.',
    'In mid-June Nestle India said it was withdrawing and destroying stock: about Rs 210 crore in the market and about Rs 110 crore in its factories and distribution centres, about Rs 320 crore in all, before other costs.',
    'On 13 August 2015 the Bombay High Court set the ban aside. It said proper procedure had not been followed and that the samples had not been tested at NABL-accredited labs.',
    'Maggi returned to Indian shelves in November 2015.'
  ];
  var maggiSource = 'Sources: Nestle India statement, 15 June 2015 (nestle.in); Business Standard and Deccan Herald, June 2015; Bombay High Court order of 13 August 2015 as reported.';
  var amul = 'In 2022 Jayen Mehta, then chief operating officer of GCMMF, the federation that markets Amul, said that in India dairy farmers get about 80 to 85% of the rupee the consumer spends, against about a third in other markets. He took charge as Amul’s managing director, at first on an interim basis, in January 2023. Our invented Varnoli passes 55 paise to its farmers. A real farmer-first claim is a number, not an adjective.';
  var amulSource = 'Sources: Rural Voice, 25 June 2022; Business Standard, 9 January 2023.';
  var tata = 'In November 2010, Ratan Tata, then chairman of the Tata group, said in a lecture in Dehradun that the group had not entered the airline business because Tata was not willing to bribe a minister. This was during the group’s effort to form a domestic airline with Singapore Airlines. By Tata’s account, a fellow industrialist said: ‘You are stupid people. The Minister was asking for Rs 15 crore. Why didn’t you pay the money?’ Tata’s reply, as printed: ‘I did not want to go to the bed knowing well that I set up an airlines by paying Rs 15 crore.’ The group stayed out of the airline business at that time. It entered aviation only in 2014 and 2015, through AirAsia India and Vistara with Singapore Airlines, and completed its purchase of Air India in January 2022. By Tata’s own account, the refusal kept the group out of airlines for years. That is what a ‘We will not’ looks like when it is real.';
  var tataSource = 'Source: Business Standard, 15 November 2010. Tata’s own account, reported at the time; the report names neither the minister nor the industrialist.';
  root.VARNOLI = { company: company, roles: roles, desks: desks, maggi: maggi, maggiSource: maggiSource, amul: amul, amulSource: amulSource, tata: tata, tataSource: tataSource };
})(typeof window !== 'undefined' ? window : globalThis);
