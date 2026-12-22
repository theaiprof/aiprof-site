/* SIM-015 Ripple, solo mode Trace: content bank (S14 14.7). Public by design: this is self-practice, so the keys
   are visible in code. All firms, people and numbers are invented and illustrative.
   Carrier: CO Company, SU Suppliers, IN Intermediaries, CU Customers, CP Competitors, PU Publics, NW In the news.
   Root: D, E, N, T, L, C, X (nothing bigger). Spread: micro codes, or 'none'. Philosophy: P, Q, S, M, W. MIT licence. */
(function (root) {
  'use strict';
  function sg(from, msg, c, r, sp, why) { return { from: from, msg: msg, c: c, r: r, sp: sp, why: why }; }
  function rp(text, key, why) { return { text: text, key: key, why: why }; }

  var FIRMS = {
    G1: { id: 'G1', kind: 'Goods', name: 'Sarpat Cycles', city: 'Ludhiana', sells: 'bicycles',
      situation: 'Makes 3,000 bicycles a day, sold through dealers across north and east India.',
      problem: 'Rivals have launched electric-assist cycles while steel costs rise.',
      signals: [
        sg('Your steel tube supplier', 'Steel prices are up 9% this quarter. We must revise the tube price from next month.', 'SU', 'E', ['CP', 'CU'], 'A cost rise is economic; it reaches you through the supplier and hits every cycle maker, and later your buyers.'),
        sg('A dealer in Patna', 'The state now gives girls free cycles through school. The order goes to whoever wins the government tender.', 'IN', 'L', ['CP'], 'A government scheme is the political-legal force; the dealer (reseller) brings it to you; rivals will bid too.'),
        sg('A buyer\u2019s review on a shopping app', 'The gears slipped in a week and the dealer had no spare parts.', 'CU', 'X', ['IN'], 'Nothing bigger: this is your product and your dealer\u2019s service. The dealer will feel it next.'),
        sg('Newspaper feature', 'Office-goers in Chandigarh and Gurugram are forming weekend cycling clubs.', 'NW', 'C', ['CU', 'IN'], 'A new habit and lifestyle is socio-cultural. It reaches you as news before any customer says it.'),
        sg('A rival brand\u2019s launch', 'Electric-assist cycle at Rs 32,000 with a three-year battery warranty.', 'CP', 'T', ['CU', 'IN'], 'New battery technology arrives through a competitor; customers and dealers will compare.'),
        sg('Your bank\u2019s branch manager', 'We can raise your working-capital limit only if your dealers pay within 60 days.', 'PU', 'X', ['IN'], 'The bank is a financial public: it affects your ability to raise money. Its own lending rule is not a macro force. Dealers will be pushed to pay faster.'),
        sg('Your factory workers\u2019 union', 'The shed touches 44 degrees in June. Shifts must end by 2 pm.', 'PU', 'N', ['CO'], 'Heat is natural. The union is an internal public. Your own plant (company) feels it in output.'),
        sg('Your freight partner', 'Diesel is dearer. Freight to Bihar goes up Rs 40 a cycle.', 'IN', 'E', ['CP', 'CU'], 'Fuel cost is economic; the transporter is a physical distribution intermediary.')
      ],
      replies: [
        rp('Order steel for a full year now, run three shifts on our best-selling roadster and cut its price by Rs 200.', 'P', 'Volume and cost first.'),
        rp('Our new frame uses aircraft-grade alloy. It is the best cycle in India; the market will find it.', 'Q', 'The product is the answer, though no one asked for it.'),
        rp('Give dealers a free cycle for every ten sold before Diwali, and run a big TV offer.', 'S', 'Push the stock.'),
        rp('Ask office cyclists and dealers what stops them buying an e-assist cycle; launch one with battery swaps at dealers.', 'M', 'Start from the need.')
      ],
      unused: { key: 'W', why: 'No reply weighs the long-run welfare of society.' } },

    G2: { id: 'G2', kind: 'Goods', name: 'Tikhavali Pickles', city: 'Guntur', sells: 'pickles',
      situation: 'Home-style mango and gongura pickles in kiranas across Andhra Pradesh and Telangana, and online.',
      problem: 'Chilli costs have jumped and buyers worry about oil and salt.',
      signals: [
        sg('Chilli traders at the market yard', 'Unseasonal rain spoiled much of the chilli crop. Prices have jumped.', 'SU', 'N', ['CP', 'CU'], 'Rain is natural; it reaches you as the supplier\u2019s price and will hit rivals and buyers.'),
        sg('A supermarket chain\u2019s buyer', 'We list only packs whose label carries the food licence number and a nutrition table, as the rules require.', 'IN', 'L', ['CP'], 'Labelling rules are political-legal; the retailer (reseller) enforces them on every brand.'),
        sg('Comments on your Instagram', 'Too much oil. My doctor says less salt. Do you make a lighter version?', 'CU', 'C', ['CP'], 'Health awareness is socio-cultural; customers carry it to you.'),
        sg('Newspaper feature', 'More Telugu families live abroad and in other cities; demand for home food sent by courier grows.', 'NW', 'D', ['CU', 'IN'], 'Migration changes where people live: demographic.'),
        sg('A rival brand', 'New "grandmother\u2019s recipe" pickle at Rs 10 less a jar, with a free spoon.', 'CP', 'X', ['IN', 'CU'], 'A rival\u2019s move with no bigger force behind it.'),
        sg('Your glass-jar maker', 'Our furnace broke down. No jars for three weeks.', 'SU', 'X', ['CO'], 'A one-off breakdown at a supplier; your own production feels it.'),
        sg('The online marketplace you sell on', 'Our new sorting robots deliver in two days, so we rank only sellers who use our warehouses.', 'IN', 'T', ['CP'], 'Fast-delivery technology changes the reseller\u2019s rules for every seller.'),
        sg('A city newspaper', 'Readers ask whether pickle makers use artificial colour. We will test five brands.', 'PU', 'C', ['CU'], 'The newspaper is a media public; growing food-safety concern is socio-cultural.')
      ],
      replies: [
        rp('Raise prices 8% to cover chilli and advertise our "authentic taste" in every paper.', 'S', 'Pass the cost on and push harder with advertising; nothing changes for the buyer.'),
        rp('Make a low-oil, low-salt range from the same recipe, and say on the jar what is in it.', 'M', 'Starts from what buyers said about oil and salt, and keeps the business going.'),
        rp('Buy chilli in bulk now and make only our two biggest sellers, in big jars, to cut cost.', 'P', 'Volume and cost per jar first.'),
        rp('Use recycled glass jars and pay Rs 5 back for every jar returned, while keeping a profit.', 'W', 'Changes the pack for the long-run good of society, at a profit.')
      ],
      unused: { key: 'Q', why: 'No reply bets on a better recipe alone.' } },

    G3: { id: 'G3', kind: 'Goods', name: 'Kansyaraag Brassware', city: 'Moradabad', sells: 'brass home decor',
      situation: 'Brass home decor for export to the US and Europe and for Indian buyers online.',
      problem: 'The US importer wants an audit and the pollution board wants effluent treatment.',
      signals: [
        sg('Your US importer', 'Our stores\u2019 customers want proof the metal is recycled and that no child works on it. Send an audit report.', 'IN', 'C', ['CP'], 'Ethical buying is a socio-cultural shift in the importer\u2019s market; the importer resells your goods.'),
        sg('Business news', 'The rupee weakens against the dollar.', 'NW', 'E', ['CP', 'IN'], 'Exchange rates are economic; they change export earnings for every exporter, and your US importer will ask for a lower dollar price.'),
        sg('Your scrap-brass dealer', 'Copper and zinc are up worldwide. Scrap brass costs 12% more.', 'SU', 'E', ['CP'], 'Metal prices are economic and reach you through the supplier.'),
        sg('Your own workshop head', 'Young karigars are leaving for factory jobs near Delhi. We are short of polishers.', 'CO', 'D', ['CP'], 'People moving out of the craft is demographic; it shows up inside your own company.'),
        sg('Pollution control board notice', 'Electroplating units must install effluent treatment by March or close.', 'PU', 'L', ['CP', 'SU'], 'The board is a government public acting on you; the rule behind it is political-legal.'),
        sg('An Indian home-decor app', 'A new anti-tarnish coating is available. We will feature coated pieces.', 'IN', 'T', ['CP'], 'New coating technology, carried by a reseller.'),
        sg('A decor influencer', 'Brass diyas are back in fashion for Diwali gifting among young couples.', 'PU', 'C', ['CU'], 'An influencer is a general or media public; a gifting fashion is socio-cultural.'),
        sg('A rival exporter', 'They cut brass planter prices 10% to win the big US order.', 'CP', 'X', ['IN'], 'A rival\u2019s move with no bigger force behind it.')
      ],
      replies: [
        rp('Install effluent treatment, use certified recycled brass and share the audit with buyers, priced so we still profit.', 'W', 'Changes the process for society and the river, and still pays.'),
        rp('Offer the importer 10% off so they overlook the audit this year.', 'S', 'Pushes the sale with a discount and dodges the real need.'),
        rp('Ask the importer which audit their stores accept and what their shoppers read on the tag; deliver exactly that.', 'M', 'Finds out what the buyer and the end shopper need, then meets it.'),
        rp('Our hand engraving is the finest in Moradabad. Good buyers will see that.', 'Q', 'Trusts the product to sell itself; no one asked about engraving.')
      ],
      unused: { key: 'P', why: 'No reply puts volume and cost first.' } },

    G4: { id: 'G4', kind: 'Goods', name: 'Dibrumati Tea', city: 'Dibrugarh', sells: 'packaged tea',
      situation: 'Packaged CTC tea from its own gardens and small growers, sold in Assam, Bengal and Bihar.',
      problem: 'Less leaf this year and buyers want tiny packs.',
      signals: [
        sg('Small tea growers', 'Drought cut the first flush. We can supply 20% less leaf.', 'SU', 'N', ['CP'], 'Drought is natural; it reaches you as less supply, and rivals face it too.'),
        sg('Your distributors in Bihar', 'Daily earnings are down, so tea stalls buy Rs 5 sachets. Nobody wants 1 kg packs.', 'IN', 'E', ['CU'], 'Low daily cash incomes are economic; resellers bring the pack-size demand.'),
        sg('Newspaper feature', 'Green tea and herbal blends grow fast among young city buyers.', 'NW', 'C', ['CU', 'CP'], 'A changing taste is socio-cultural.'),
        sg('State labour department', 'New minimum wage for tea garden workers from April.', 'PU', 'L', ['CO', 'CP'], 'The department is a government public; the wage law is political-legal; your own gardens and rivals feel it.'),
        sg('Your distributor in Siliguri', 'More homes here are small nuclear families now. The 1 kg pack sits on the shelf for weeks.', 'IN', 'D', ['CU'], 'Smaller households are demographic; the reseller sees it first.'),
        sg('Your packaging supplier', 'We can now make biodegradable sachets at 6% more cost.', 'SU', 'T', ['PU'], 'New material technology from a supplier; publics will notice what you choose.'),
        sg('A customer\u2019s letter', 'Since the dry summer your tea tastes flat. Is it the same tea?', 'CU', 'N', 'none', 'The drought changed the leaf; the customer carries the effect of a natural force.'),
        sg('A 10-minute delivery app in Kolkata', 'We will list premium tea in 100 g gift tins for quick delivery.', 'IN', 'T', ['CP'], 'Quick-commerce technology, carried by a reseller.')
      ],
      replies: [
        rp('Make Rs 5 sachets for tea stalls and small packs for daily-wage families, priced to keep our margin.', 'M', 'Fits pack size to what stalls and families can pay, profitably.'),
        rp('Blend in cheaper leaf from elsewhere and push 1 kg packs with a free cup.', 'S', 'Pushes the pack nobody wants with a freebie.'),
        rp('Run the factory flat out on one 1 kg pack to cut the cost per kilo.', 'P', 'One product, maximum volume, lowest cost.'),
        rp('Pay small growers above the market for sustainably grown leaf and use biodegradable sachets that say why.', 'W', 'Weighs growers and the planet as well as buyers.')
      ],
      unused: { key: 'Q', why: 'No reply bets on a finer tea alone.' } },

    V1: { id: 'V1', kind: 'Service', name: 'Prashnottar Academy', city: 'Kota', sells: 'entrance exam coaching',
      situation: 'Coaching for engineering and medical entrance exams, 4,000 students, with hostels run by local owners.',
      problem: 'Fewer students came this year and parents are worried about stress.',
      signals: [
        sg('Hostel owners\u2019 association', 'Rooms are empty. Many students now take online classes from home.', 'PU', 'T', ['CU', 'CP'], 'Hostel owners are a local public; online learning is technological.'),
        sg('Parents\u2019 WhatsApp group', 'We want weekly progress reports and a counsellor who calls us.', 'CU', 'C', ['CP'], 'Parents (the buyers) carry a shift in values about student wellbeing: socio-cultural.'),
        sg('News', 'A new state rule (illustrative) makes coaching centres register, cap batch sizes and offer counselling.', 'NW', 'L', ['CP', 'CU'], 'A rule is political-legal; it reaches every institute at once.'),
        sg('Two senior teachers', 'An online platform offers us double the salary.', 'CO', 'T', ['CP'], 'Online platforms are technological; the pull shows up inside your company.'),
        sg('A rival institute', 'Free foundation course for Class 9 students who sign up for two years.', 'CP', 'X', ['CU'], 'A rival\u2019s move.'),
        sg('A fintech lender', 'With fees rising, families want EMIs. We can offer no-cost EMIs if you tie up with us.', 'IN', 'E', ['CU'], 'A lender that helps customers pay is a financial intermediary; rising costs are economic.'),
        sg('A city newspaper', 'A series on student stress in coaching hubs starts tomorrow.', 'PU', 'C', ['CU', 'CO'], 'A media public; concern for wellbeing is socio-cultural.'),
        sg('Your study-material printer', 'Paper is up 15%.', 'SU', 'E', ['CP'], 'A cost rise from a supplier.')
      ],
      replies: [
        rp('Cut fees 20% and give a free tablet to anyone who joins this month.', 'S', 'A discount and a gift to fill seats, with no change to the service.'),
        rp('Put 300 students in each batch to cut cost per student, and hire cheaper tutors.', 'P', 'Cost per student first, whatever the student experience.'),
        rp('Add counsellors, weekly parent calls, small doubt groups and a hybrid online option, at fees that still pay.', 'M', 'Answers what parents and students asked for, and stays viable.'),
        rp('Start a free mental-health helpline and cap daily study hours for every student, even if a few leave.', 'W', 'Puts students\u2019 long-run wellbeing ahead of short-run numbers.')
      ],
      unused: { key: 'Q', why: 'No reply bets on better teaching alone.' } },

    V2: { id: 'V2', kind: 'Service', name: 'Kayalyatra Buses', city: 'Kerala', sells: 'intercity bus travel',
      situation: '40 air-conditioned buses on Kochi to Bengaluru and Kochi to Chennai routes, booked mostly through apps.',
      problem: 'Apps will rank operators by punctuality, and families worry about night safety.',
      signals: [
        sg('The booking app', 'From next month we rank operators by on-time score and reviews.', 'IN', 'T', ['CP', 'CU'], 'The app resells your seats; tracking technology changes its rules for everyone.'),
        sg('News', 'Monsoon landslides close a ghat road for three weeks.', 'NW', 'N', ['CU', 'CP'], 'Natural.'),
        sg('Your diesel dealer', 'Diesel is up Rs 2 a litre.', 'SU', 'E', ['CP'], 'Economic, through a supplier.'),
        sg('Families on your Facebook page', 'Is there a woman attendant on night buses? We need it for our daughters.', 'CU', 'C', ['CP'], 'Changing expectations about safety and women travelling alone: socio-cultural.'),
        sg('Motor vehicles department', 'Speed governors and GPS must be fitted and linked to our control room.', 'PU', 'L', ['CP'], 'Government public; the rule is political-legal.'),
        sg('The booking app\u2019s route report', 'More senior citizens now travel alone to visit children in Bengaluru.', 'IN', 'D', ['CU', 'CP'], 'An ageing population with children who moved away is demographic; the app\u2019s data carries it to you.'),
        sg('Your operations manager', 'Drivers are doing back-to-back night shifts. It is unsafe; we need rest rooms at the depot.', 'CO', 'X', ['PU'], 'A problem inside your own company, raised by your own department; publics will judge it.'),
        sg('The railway\u2019s own launch announcement', 'A new fast train between Kochi and Bengaluru starts next year.', 'CP', 'T', ['CU'], 'A substitute competitor arriving through new technology.')
      ],
      replies: [
        rp('Fit GPS, add women attendants on night buses, publish on-time scores and fix delays, at a fare that still pays.', 'M', 'Meets what the app and families now ask for, profitably.'),
        rp('Our buses have the most comfortable seats in Kerala. Passengers will choose comfort.', 'Q', 'Bets on the product while buyers ask about time and safety.'),
        rp('Offer 30% off on the app this month to climb the ranking.', 'S', 'Buys sales with a discount; delays stay.'),
        rp('Train every crew in road safety, give drivers real rest, and share live safety data with the public.', 'W', 'Safety for crews, passengers and other road users, not only for sales.')
      ],
      unused: { key: 'P', why: 'No reply puts more buses and lower cost first.' } },

    V3: { id: 'V3', kind: 'Service', name: 'Devdaru Homestays', city: 'Himachal Pradesh', sells: 'village homestays',
      situation: 'A network of 12 village homestays near Shimla run by local families.',
      problem: 'Water shortage and waste rules, and a new kind of guest.',
      signals: [
        sg('News', 'Hotter plains push more families to the hills, but hill towns face water shortages.', 'NW', 'N', ['CU', 'PU'], 'Natural.'),
        sg('Online travel platform', 'Guests now filter by "workation-ready": fast Wi-Fi and a desk.', 'IN', 'T', ['CP'], 'Remote-work technology, carried by a reseller platform.'),
        sg('Village panchayat', 'Tourist garbage is piling up on our trails and in our streams. We ask every homestay to help.', 'PU', 'N', ['CP'], 'The panchayat is a government and local public; the concern is waste in the natural environment. (No rule is announced, so it is not political-legal.)'),
        sg('Your vegetable and milk suppliers', 'Fewer young people farm here now. We cannot meet the guests\u2019 orders.', 'SU', 'D', ['CP'], 'Young people leaving villages is demographic.'),
        sg('Guest reviews', 'Lovely family, but the geyser is cold and nobody answers the phone after 9 pm.', 'CU', 'X', 'none', 'Your own service failure; nothing bigger.'),
        sg('A hotel chain', 'A new resort with a pool opens 2 km away.', 'CP', 'X', ['CU'], 'A rival\u2019s move.'),
        sg('State tourism department', 'Registered homestays get a subsidy for solar water heaters.', 'PU', 'L', ['CP'], 'Government public; a scheme is political-legal.'),
        sg('Your bank', 'Interest rates are up. No new renovation loans this year.', 'PU', 'E', ['CO'], 'Financial public; rates are economic.')
      ],
      replies: [
        rp('Fill every room in peak season, add extra beds and cut the price to stay full.', 'P', 'Capacity and volume first.'),
        rp('Add fast Wi-Fi and desks, fix hot water and night phone cover, and promote weekday stays for remote workers.', 'M', 'Fixes what guests complained about and serves the new kind of guest.'),
        rp('Fit solar heaters and rainwater tanks, sort waste, and invite guests to stay longer and use less water, at a price that pays.', 'W', 'Protects the village\u2019s water and land while staying in business.'),
        rp('Pay travel bloggers to post our views weekly and push a "last rooms left" offer.', 'S', 'Pressure and promotion; the cold geyser is still cold.')
      ],
      unused: { key: 'Q', why: 'No reply bets on nicer rooms alone.' } },

    V4: { id: 'V4', kind: 'Service', name: 'Mangalvela Weddings', city: 'Jaipur', sells: 'wedding planning',
      situation: 'Plans about 60 weddings a year, from venue to decor to catering.',
      problem: 'Couples want smaller, greener weddings, and rivals sell technology.',
      signals: [
        sg('News', 'The average age at marriage keeps rising.', 'NW', 'D', ['CU'], 'Demographic.'),
        sg('Caterers and tent suppliers', 'Rates on the most auspicious dates are up 20%. Book now or lose them.', 'SU', 'C', ['CP'], 'Demand piles onto auspicious dates because of custom: socio-cultural.'),
        sg('A palace hotel venue', 'Only planners on our approved list, who pay a listing fee, may work here.', 'SU', 'X', ['CP'], 'The venue supplies you; its own rule is not a macro force.'),
        sg('A police notice', 'No DJ music after 10 pm near homes.', 'PU', 'L', ['CU', 'SU'], 'Government public; noise rules are political-legal.'),
        sg('Young couples on Instagram', 'We want a green wedding: no plastic, digital invites, local flowers.', 'CU', 'C', ['SU'], 'A values shift: socio-cultural. Your suppliers will feel it next.'),
        sg('A rival planner', 'Free drone shoot and live stream for relatives abroad.', 'CP', 'T', ['CU'], 'Technology arriving through a competitor.'),
        sg('A payment gateway', 'Our new app splits a wedding bill into six instalments in seconds. Want it on your site?', 'IN', 'T', ['CU'], 'A financial intermediary bringing new payment technology.'),
        sg('Your own team', 'Our two best decorators want to start their own firm.', 'CO', 'X', ['CP'], 'Inside your company; they may become competitors.')
      ],
      replies: [
        rp('Design small, personal weddings with digital invites, local flowers and a live stream for relatives abroad, priced for smaller budgets.', 'M', 'Designs the service around what couples now want.'),
        rp('Offer "book today, free mehendi" and call every engaged couple on our list daily.', 'S', 'Hard selling with a freebie.'),
        rp('Make every wedding plastic-free, send leftover food to a shelter and use local artisans, at a price that still pays.', 'W', 'Cuts waste and helps local artisans, at a profit.'),
        rp('Our decor is the grandest in Jaipur. Couples who want the best will come.', 'Q', 'The product is the answer, though couples asked for smaller and greener.')
      ],
      unused: { key: 'P', why: 'No reply puts more weddings at lower cost first.' } }
  };

  /* holistic versions of the societal reply, for syllabi that list holistic marketing */
  var HOLISTIC = {"G2": "Plan the year with chilli growers, kiranas and our own kitchen together: one fair price, one story on every jar, and a score for waste as well as profit.", "G3": "Bring polishers, scrap dealers and the importer into one plan: training, clean metal, one shared audit, and a yearly score for profit, people and the river.", "G4": "Plan with growers, garden workers and distributors as partners, have every department give the same promise, and judge the year on profit, wages and land.", "V1": "Train teachers, hostel owners and the front desk to care for students the same way, and judge the year on results, wellbeing and fees together.", "V2": "Give drivers proper rest, work with the app and the depots as partners, make every department keep one safety promise, and report profit and accidents together.", "V3": "Treat host families, farmers and the panchayat as partners: train hosts, keep one promise across all 12 homes, and judge the year on income and water.", "V4": "Train our crew, sign yearly deals with caterers and florists, give couples one contact for everything, and count waste as well as profit."};

  var REVISION = {
    D: 'Demographic: the size, age, location and make-up of the population (births, ageing, migration, household size).',
    E: 'Economic: incomes, prices, costs, interest rates, exchange rates, spending power.',
    N: 'Natural: weather, climate, water, raw materials from nature, pollution and waste.',
    T: 'Technological: new machines, materials, apps, platforms and ways of doing things.',
    L: 'Political-legal: laws, rules, taxes, government schemes and how they are enforced.',
    C: 'Socio-cultural: values, beliefs, habits, tastes, lifestyles and customs.',
    X: 'Nothing bigger: the actor did it for its own reasons (a breakdown, a rival\u2019s price cut, a lender\u2019s own rule).'
  };

  var api = { FIRMS: FIRMS, HOLISTIC: HOLISTIC, GOODS: ['G1', 'G2', 'G3', 'G4'], SERVICE: ['V1', 'V2', 'V3', 'V4'], REVISION: REVISION };
  root.TRACE_BANK = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
