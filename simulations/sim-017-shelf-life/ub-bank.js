/* SIM-017 Shelf Life, solo mode Unboxed: content bank (spec S14, 14.9).
   Public by design: the keys are visible in this file, which is fine for self-practice.
   Every brand, company, address, phone number, email and figure here is invented and illustrative.
   Email addresses use the reserved .example ending so they can never reach anyone.
   Fields: sleeve (owner, about, plans, tm = trademark search, field = field note, verdict, btype),
   label (maker, address, common, qty, qtyBad, mrp, usp and uspUnit if a unit sale price is needed, country if imported, extra lines),
   tray (core, actual x4, aug x3), notes N1 and N2 (consumer notes carry aw, cmp, ins; business notes carry why),
   date stamp (sales and rivals for Years 1 to 6, stage key, moves by stage), leaflet (lines, depthItem, keys, leastLine). */
(function (G) {
  'use strict';
  G.UB_BANK = [
 {
  "id": "A1",
  "brand": "Saranga Nashta",
  "product": "Instant poha cup",
  "owner": "Saranga Foods Pvt Ltd, Indore.",
  "about": "Saranga Foods sells namkeen as \"Saranga\". This cup carries \"Saranga\" plus a new word, \"Nashta\" (breakfast).",
  "plans": "Upma and vermicelli cups next year, all as \"Saranga Nashta\".",
  "tm": "No mark within one letter found for packaged foods.",
  "field": "Shopkeepers in Indore and Bhopal read the name aloud at once and said it sounds like a proper breakfast.",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, not a mere description (Saranga is the company's own coined mark), \"Nashta\" hints at the benefit, and it stretches to every breakfast cup planned.",
  "btype": "SUB",
  "btypeWhy": "Parent brand Saranga plus a new word for the new line: a sub-brand.",
  "maker": "Saranga Foods Pvt Ltd",
  "address": "Plot 22, Industrial Area, Sanwer Road, Indore 452015",
  "common": "Instant poha (flattened rice) breakfast cup",
  "qty": "80 g",
  "qtyBad": "1 cup",
  "mrp": 40,
  "usp": "0.50",
  "uspUnit": "g",
  "extra": [
   "Best before 6 months from manufacture",
   "Add hot water to the line and wait 3 minutes"
  ],
  "core": "A hot, filling breakfast in three minutes, wherever I am.",
  "actual": [
   "80 g paper cup with a peel-off lid",
   "Indori masala flavour with peanuts and sev",
   "Saffron sleeve with the Saranga Nashta name",
   "A folding spoon inside the lid"
  ],
  "aug": [
   "Crushed cups in an online order replaced free",
   "Weekly refill delivery for office pantries",
   "WhatsApp helpline for complaints"
  ],
  "notes": [
   {
    "story": "Students and office-goers grab it at the nearest kirana or station stall on the way out.",
    "key": "CONV",
    "aw": 90,
    "cmp": 1.1,
    "ins": 5
   },
   {
    "story": "A software firm in Pune buys 3,000 cups a month for the free breakfast shelf in its office pantry.",
    "key": "SUP",
    "why": "Used up in running the office, like tea, paper and cleaning material: operating supplies."
   }
  ],
  "sales": [
   40,
   70,
   110,
   180,
   300,
   480
  ],
  "rivals": [
   1,
   1,
   2,
   2,
   3,
   3
  ],
  "g6": 60.0,
  "stage": "I",
  "moves": {
   "I": "Get it tried: free cups at colleges and stations, and explain the \"add water and wait\" idea on the shelf.",
   "G": "Add flavours and sizes, and get into every station stall and quick-commerce app before rivals do.",
   "M": "Find new users such as hostels and trains, add a combo pack, and cut cost per cup.",
   "D": "Keep only the best flavour, stop advertising, and sell to loyal buyers until it no longer pays."
  },
  "leafOwner": "Saranga Foods",
  "lines": [
   {
    "name": "Namkeen",
    "items": [
     [
      "Bhujia",
      3
     ],
     [
      "Mixture",
      2
     ],
     [
      "Salted peanuts",
      2
     ]
    ]
   },
   {
    "name": "Ready breakfast",
    "items": [
     [
      "Saranga Nashta poha cup",
      3
     ],
     [
      "Upma cup",
      2
     ]
    ]
   },
   {
    "name": "Spices",
    "items": [
     [
      "Garam masala",
      2
     ],
     [
      "Turmeric powder",
      3
     ]
    ]
   },
   {
    "name": "Pet food",
    "items": [
     [
      "Dog biscuits",
      1
     ]
    ]
   }
  ],
  "depthItem": "Saranga Nashta poha cup",
  "width": 4,
  "length": 8,
  "depth": 3,
  "leastLine": "Pet food",
  "leastWhy": "Pet food needs different shops (pet stores), a different buyer need and a different plant; the other three lines are human food sold in kiranas."
 },
 {
  "id": "A2",
  "brand": "SuperClean Bar",
  "product": "Dishwash bar",
  "owner": "Ujjwalam Home Care Ltd, Vadodara.",
  "about": "Ujjwalam sells every product under its own separate name. \"Ujjwalam\" appears only in the small print on the back.",
  "plans": "No other products planned under this name.",
  "tm": "Many sellers already use \"super clean\" on soaps and cleaners; no single owner.",
  "field": "The ad agency says the name \"explains itself\".",
  "verdict": "DESC",
  "verdictWhy": "\"Super\", \"clean\" and \"bar\" only describe the kind and quality of the goods. The Trade Marks Registry can refuse such a mark, and rivals can use the same words.",
  "btype": "IND",
  "btypeWhy": "Each Ujjwalam product has its own name and the company stays in the background: individual branding.",
  "maker": "Ujjwalam Home Care Ltd",
  "address": "14 GIDC Estate, Makarpura, Vadodara 390010",
  "common": "Dishwash bar",
  "qty": "200 g",
  "qtyBad": "1 bar",
  "mrp": 20,
  "usp": "0.10",
  "uspUnit": "g",
  "extra": [
   "Keep away from children",
   "Rinse utensils well after washing"
  ],
  "core": "Grease-free, shining utensils with little effort.",
  "actual": [
   "200 g green bar in a printed paper wrapper",
   "Lemon fragrance",
   "Mild formula that is gentle on hands",
   "A scrub pad packed with every bar"
  ],
  "aug": [
   "A crumbling bar replaced free by the kirana",
   "Free home delivery through the kirana's phone order",
   "Monthly credit for restaurants that buy in bulk"
  ],
  "notes": [
   {
    "story": "Bought with the weekly groceries at whichever shop is nearest; buyers take what is on the counter.",
    "key": "CONV",
    "aw": 95,
    "cmp": 1.0,
    "ins": 8
   },
   {
    "story": "A chain of 30 dhabas on the highway buys 2,000 bars a month to wash its utensils.",
    "key": "SUP",
    "why": "Used up in the dhabas' daily work, not built into what they sell: operating supplies."
   }
  ],
  "sales": [
   6000,
   5800,
   5500,
   5100,
   4600,
   4100
  ],
  "rivals": [
   30,
   30,
   28,
   26,
   24,
   22
  ],
  "g6": -10.9,
  "stage": "D",
  "moves": {
   "I": "Run free trials in homes and explain what a dishwash bar is.",
   "G": "Open new states and add fragrances before rivals take the shelves.",
   "M": "Win buyers from rivals with a combo pack and a cheaper large bar.",
   "D": "Cut sizes and spending, keep loyal buyers, and move the money to liquid dishwash."
  },
  "leafOwner": "Ujjwalam Home Care",
  "lines": [
   {
    "name": "Dishwash",
    "items": [
     [
      "Dishwash bar",
      3
     ],
     [
      "Dish liquid",
      2
     ],
     [
      "Scrub pads",
      2
     ]
    ]
   },
   {
    "name": "Laundry",
    "items": [
     [
      "Detergent powder",
      3
     ],
     [
      "Laundry bar",
      2
     ]
    ]
   },
   {
    "name": "Floor care",
    "items": [
     [
      "Floor cleaner",
      2
     ]
    ]
   },
   {
    "name": "Stationery",
    "items": [
     [
      "School notebooks",
      4
     ]
    ]
   }
  ],
  "depthItem": "Dishwash bar",
  "width": 4,
  "length": 7,
  "depth": 3,
  "leastLine": "Stationery",
  "leastWhy": "Notebooks need a different plant and stationery shops; the other lines are cleaning products for the same kirana shelf."
 },
 {
  "id": "A3",
  "brand": "Kadvi",
  "product": "Milk chocolate bar",
  "owner": "Mithasri Confectionery Pvt Ltd, Pune.",
  "about": "Mithasri gives each of its sweets its own name; the company name is in the small print.",
  "plans": "Launch in Uttar Pradesh, Bihar and Madhya Pradesh next.",
  "tm": "No mark within one letter found for confectionery.",
  "field": "Dealers in Lucknow laughed and asked why a sweet chocolate has that name.",
  "verdict": "UNF",
  "verdictWhy": "\"Kadvi\" means \"bitter\" in Hindi. For a sweet treat sold in Hindi-speaking states, the name says the opposite of the benefit.",
  "btype": "IND",
  "btypeWhy": "The bar has its own name, not Mithasri's: individual branding.",
  "maker": "Mithasri Confectionery Pvt Ltd",
  "address": "Gat 118, Chakan Industrial Area, Pune 410501",
  "common": "Milk chocolate",
  "qty": "40 g",
  "qtyBad": "1 bar",
  "mrp": 30,
  "usp": "0.75",
  "uspUnit": "g",
  "extra": [
   "Best before 9 months from manufacture",
   "Store in a cool, dry place"
  ],
  "core": "A small sweet treat that lifts my mood.",
  "actual": [
   "40 g bar in six snap-off pieces",
   "30% cocoa, smooth milk taste",
   "Wrapper that keeps the bar firm in summer heat",
   "Gold Kadvi lettering on a brown wrapper"
  ],
  "aug": [
   "Melted bars from an online order replaced free",
   "Free gift wrapping at the store counter",
   "Consumer helpline for complaints"
  ],
  "notes": [
   {
    "story": "Picked up on impulse at the billing counter or a paan shop, with no comparing.",
    "key": "CONV",
    "aw": 85,
    "cmp": 1.0,
    "ins": 10
   },
   {
    "story": "A bakery chain buys 50,000 bars a month to melt into its chocolate cakes.",
    "key": "MAT",
    "why": "The chocolate becomes part of the cake the bakery sells: materials and parts."
   }
  ],
  "sales": [
   9000,
   9400,
   9800,
   10100,
   10300,
   10400
  ],
  "rivals": [
   18,
   20,
   21,
   22,
   22,
   22
  ],
  "g6": 1.0,
  "stage": "M",
  "moves": {
   "I": "Explain what milk chocolate is and give free samples in schools.",
   "G": "Open new cities fast and add sizes before rivals arrive.",
   "M": "Add festive packs and new flavours, win share at the counter, and keep cost down.",
   "D": "Cut the range to one bar and stop advertising."
  },
  "leafOwner": "Mithasri Confectionery",
  "lines": [
   {
    "name": "Chocolates",
    "items": [
     [
      "Kadvi milk bar",
      2
     ],
     [
      "Dark bar",
      1
     ],
     [
      "Wafer bar",
      3
     ]
    ]
   },
   {
    "name": "Toffees",
    "items": [
     [
      "Milk toffee",
      2
     ],
     [
      "Mango toffee",
      1
     ]
    ]
   },
   {
    "name": "Festive gift boxes",
    "items": [
     [
      "Diwali box",
      2
     ]
    ]
   },
   {
    "name": "Gas stoves",
    "items": [
     [
      "Two-burner stove",
      1
     ]
    ]
   }
  ],
  "depthItem": "Kadvi milk bar",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Gas stoves",
  "leastWhy": "Stoves need a metal plant and kitchen-appliance shops; the other three lines are sweets made in the same plant and sold at the same counters."
 },
 {
  "id": "A4",
  "brand": "Nidhimart Daily",
  "product": "Glucose biscuits",
  "owner": "Nidhimart Supermarkets (a retail chain); made by a contract bakery in Haridwar.",
  "about": "The biscuits are made by a contract bakery but owned and sold only by the Nidhimart supermarket chain, under the chain's name.",
  "plans": "Nidhimart will put \"Nidhimart Daily\" on atta, rice and tea too.",
  "tm": "No mark within one letter found for biscuits.",
  "field": "Shoppers said the name tells them it is the store's own everyday range.",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, distinctive (the chain's own coined name), \"Daily\" suggests everyday value, and it stretches to every staple the chain plans.",
  "btype": "PL",
  "btypeWhy": "A retailer's own brand made by someone else: private label.",
  "maker": "Shubhanjali Bakers Pvt Ltd (for Nidhimart Supermarkets)",
  "address": "Plot 7, Sector 5, SIDCUL, Haridwar 249403",
  "common": "Glucose biscuits",
  "qty": "100 g",
  "qtyBad": "16 biscuits approx.",
  "mrp": 10,
  "usp": "0.10",
  "uspUnit": "g",
  "extra": [
   "Best before 6 months from manufacture",
   "Sold only at Nidhimart stores"
  ],
  "core": "Quick energy with my tea, at a price I do not think about.",
  "actual": [
   "100 g pack of about 16 biscuits",
   "Wheat flour and glucose recipe",
   "Blue and white Nidhimart Daily wrapper",
   "Inner tray that keeps biscuits whole"
  ],
  "aug": [
   "Any pack returned at the store, no questions asked",
   "Loyalty points on the Nidhimart card",
   "Free home delivery above Rs 299"
  ],
  "notes": [
   {
    "story": "Bought every week from the store shelf next to the tea, without a second look.",
    "key": "CONV",
    "aw": 92,
    "cmp": 1.2,
    "ins": 4
   },
   {
    "story": "Mothers buying for school tiffins read the sugar line on labels in three shops before choosing.",
    "key": "SHOP",
    "aw": 90,
    "cmp": 2.7,
    "ins": 12
   }
  ],
  "sales": [
   20000,
   20200,
   19800,
   19000,
   18000,
   16800
  ],
  "rivals": [
   15,
   15,
   14,
   14,
   13,
   12
  ],
  "g6": -6.7,
  "stage": "D",
  "moves": {
   "I": "Give free packs to make people try glucose biscuits for the first time.",
   "G": "Add new sizes and open new cities quickly.",
   "M": "Win share with a bigger value pack and defend shelf space.",
   "D": "Keep one size for loyal buyers, cut spending, and move shelf space to newer biscuits."
  },
  "leafOwner": "Nidhimart own labels",
  "lines": [
   {
    "name": "Staples",
    "items": [
     [
      "Atta",
      3
     ],
     [
      "Basmati rice",
      4
     ],
     [
      "Toor dal",
      2
     ]
    ]
   },
   {
    "name": "Biscuits",
    "items": [
     [
      "Nidhimart Daily glucose",
      2
     ],
     [
      "Cream biscuits",
      3
     ]
    ]
   },
   {
    "name": "Home care",
    "items": [
     [
      "Detergent powder",
      2
     ]
    ]
   },
   {
    "name": "Two-wheeler helmets",
    "items": [
     [
      "Helmet",
      2
     ]
    ]
   }
  ],
  "depthItem": "Nidhimart Daily glucose",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Two-wheeler helmets",
  "leastWhy": "Helmets need a different supplier, safety approval and a different shopper need; the other lines are groceries for the same trolley."
 },
 {
  "id": "A5",
  "brand": "Ghanaura",
  "product": "Coconut hair oil",
  "owner": "Prakritam Consumer Ltd, Kochi.",
  "about": "Prakritam sells hair oil, shampoo, soap and baby oil, all under the one name \"Ghanaura\". The company name \"Prakritam\" is not on the front.",
  "plans": "Face wash and baby care, also as Ghanaura.",
  "tm": "No mark within one letter found for hair and skin care.",
  "field": "Buyers in Kerala and Tamil Nadu said the name sounds like \"thick hair\".",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, coined and distinctive, suggests thick hair (ghana) without describing the product, and it stretches across personal care.",
  "btype": "FAM",
  "btypeWhy": "One brand name, not the company's, across many products: family or umbrella branding.",
  "maker": "Prakritam Consumer Ltd",
  "address": "Door 41/1120, Kalamassery Industrial Estate, Kochi 683104",
  "common": "Coconut hair oil",
  "qty": "200 ml",
  "qtyBad": "1 bottle",
  "mrp": 120,
  "usp": "0.60",
  "uspUnit": "ml",
  "extra": [
   "For external use only",
   "Recyclable bottle"
  ],
  "core": "Thick, healthy hair, the way my mother's was.",
  "actual": [
   "200 ml bottle of cold-pressed coconut oil",
   "Flip-top cap that does not leak in a bag",
   "Green leaf mark with the Ghanaura name",
   "Light jasmine fragrance"
  ],
  "aug": [
   "Free scalp check at salon camps",
   "Money back within 30 days if not satisfied",
   "Helpline in six languages"
  ],
  "notes": [
   {
    "story": "Loyal buyers ask for the brand by name and go to another shop if it is out of stock.",
    "key": "SPEC",
    "aw": 92,
    "cmp": 1.3,
    "ins": 48
   },
   {
    "story": "New buyers in north India pick whichever coconut oil is on the shelf.",
    "key": "CONV",
    "aw": 90,
    "cmp": 1.2,
    "ins": 18
   }
  ],
  "sales": [
   58000,
   59000,
   60000,
   60500,
   60800,
   61000
  ],
  "rivals": [
   30,
   31,
   32,
   32,
   33,
   33
  ],
  "g6": 0.3,
  "stage": "M",
  "moves": {
   "I": "Teach buyers what coconut hair oil does with free samples.",
   "G": "Rush into new states and add bottle sizes before rivals.",
   "M": "Find new users and uses (a light, non-sticky oil for young buyers, a pre-wash use) and defend share.",
   "D": "Cut sizes, stop advertising, and plan to drop it."
  },
  "leafOwner": "Prakritam Consumer (all as Ghanaura)",
  "lines": [
   {
    "name": "Hair care",
    "items": [
     [
      "Coconut oil",
      4
     ],
     [
      "Almond oil",
      2
     ],
     [
      "Shampoo",
      3
     ]
    ]
   },
   {
    "name": "Skin care",
    "items": [
     [
      "Soap",
      3
     ],
     [
      "Face wash",
      2
     ]
    ]
   },
   {
    "name": "Baby care",
    "items": [
     [
      "Baby massage oil",
      2
     ],
     [
      "Baby soap",
      1
     ]
    ]
   },
   {
    "name": "Instant noodles",
    "items": [
     [
      "Noodles",
      2
     ]
    ]
   }
  ],
  "depthItem": "Coconut oil",
  "width": 4,
  "length": 8,
  "depth": 4,
  "leastLine": "Instant noodles",
  "leastWhy": "Noodles are food: a different plant, a different aisle, and a hair-oil name on food puts buyers off. The other lines are personal care."
 },
 {
  "id": "A6",
  "brand": "Mchhrx",
  "product": "Mosquito repellent refill",
  "owner": "Raksharth Chemicals Ltd, Hyderabad.",
  "about": "Raksharth gives each product its own name; the company is named only in the small print.",
  "plans": "A mosquito coil next year.",
  "tm": "No mark within one letter found.",
  "field": "Shopkeepers could not read the name aloud and asked buyers to point at the pack.",
  "verdict": "HARD",
  "verdictWhy": "\"Mchhrx\" has no vowels in \"Mchhr\" and a run of five consonants: nobody can say it, so nobody can ask for it.",
  "btype": "IND",
  "btypeWhy": "The product has its own name, not the company's: individual branding.",
  "maker": "Raksharth Chemicals Ltd",
  "address": "Plot 9, IDA Jeedimetla, Hyderabad 500055",
  "common": "Liquid mosquito repellent refill",
  "qty": "45 ml",
  "qtyBad": "1 refill",
  "mrp": 85,
  "usp": "1.89",
  "uspUnit": "ml",
  "extra": [
   "Keep away from food and children",
   "Lasts up to 45 nights"
  ],
  "core": "A full night's sleep without mosquito bites.",
  "actual": [
   "45 ml refill that lasts 45 nights",
   "Fits the common plug-in machines",
   "Low-smell formula",
   "Purple carton with the name"
  ],
  "aug": [
   "Machine replaced free for one year",
   "Monthly refill delivered home on subscription",
   "Helpline that explains safe use around babies"
  ],
  "notes": [
   {
    "story": "Bought at the nearest shop when the old refill runs out, often late in the evening.",
    "key": "CONV",
    "aw": 80,
    "cmp": 1.0,
    "ins": 9
   },
   {
    "story": "A hotel chain buys 1,000 refills a month for its 300 rooms.",
    "key": "SUP",
    "why": "Used up in running the hotel, like soap and tissues: operating supplies."
   }
  ],
  "sales": [
   52000,
   50000,
   47000,
   43000,
   38500,
   34000
  ],
  "rivals": [
   25,
   25,
   24,
   22,
   20,
   18
  ],
  "g6": -11.7,
  "stage": "D",
  "moves": {
   "I": "Explain what a liquid refill is with free machines in homes.",
   "G": "Add sizes and open new states fast.",
   "M": "Win buyers from rivals with combo packs and keep cost per night low.",
   "D": "Keep one size for loyal buyers, cut spending, and plan the next product."
  },
  "leafOwner": "Raksharth Chemicals",
  "lines": [
   {
    "name": "Mosquito control",
    "items": [
     [
      "Liquid refill",
      2
     ],
     [
      "Coils",
      2
     ],
     [
      "Plug-in machine",
      1
     ]
    ]
   },
   {
    "name": "Garden care",
    "items": [
     [
      "Plant food",
      3
     ],
     [
      "Plant pest spray",
      1
     ]
    ]
   },
   {
    "name": "Drinking water",
    "items": [
     [
      "Packaged water",
      2
     ]
    ]
   }
  ],
  "depthItem": "Liquid refill",
  "width": 3,
  "length": 6,
  "depth": 2,
  "leastLine": "Drinking water",
  "leastWhy": "Drinking water from a maker of insect killers needs a food plant and food licence, and buyers will not trust it. The other lines are chemicals for home and garden."
 },
 {
  "id": "B1",
  "brand": "Tejasva",
  "product": "Pressure cooker",
  "owner": "Lohitam Metal Works Pvt Ltd, Ludhiana.",
  "about": "Lohitam sells cookers, kadhais and kettles, all as \"Tejasva\". The name \"Lohitam\" is not on the front.",
  "plans": "Kadhais, tawas and electric kettles, all as Tejasva.",
  "tm": "Found \"Tejasvo\", registered by another company for cookware and kitchen utensils.",
  "field": "Dealers liked the sound of the name.",
  "verdict": "CLOSE",
  "verdictWhy": "\"Tejasva\" is one letter from \"Tejasvo\", already registered for the same goods. Expect a legal notice and buyers who mix the two up.",
  "btype": "FAM",
  "btypeWhy": "One brand, not the company's name, across cookers, kadhais and kettles: family or umbrella branding.",
  "maker": "Lohitam Metal Works Pvt Ltd",
  "address": "B-37, Focal Point Phase 4, Ludhiana 141010",
  "common": "Pressure cooker (5 litre)",
  "qty": "1 N",
  "qtyBad": "5 L",
  "mrp": 2450,
  "extra": [
   "ISI marked",
   "Read the safety booklet before first use"
  ],
  "core": "Dal, rice and rajma cooked fast and safely for my family.",
  "actual": [
   "5-litre aluminium body with an induction base",
   "Safety valve and gasket with the ISI mark",
   "Cool-touch handles",
   "Tejasva name pressed into the lid"
  ],
  "aug": [
   "5-year warranty on the body",
   "Gasket replaced free for two years at any dealer",
   "Cooking demo at the shop"
  ],
  "notes": [
   {
    "story": "Families visit three or four shops, compare weight, base and price, and ask neighbours.",
    "key": "SHOP",
    "aw": 85,
    "cmp": 3.4,
    "ins": 14
   },
   {
    "story": "A restaurant chain buys 200 large cookers for its kitchens.",
    "key": "CAP",
    "why": "Kitchen equipment that lasts years and helps the restaurant make what it sells: a capital item (accessory equipment)."
   }
  ],
  "sales": [
   11000,
   11500,
   11800,
   12000,
   12100,
   12000
  ],
  "rivals": [
   25,
   26,
   27,
   27,
   27,
   26
  ],
  "g6": -0.8,
  "stage": "M",
  "moves": {
   "I": "Show families what a pressure cooker is with demos.",
   "G": "Open new states and add sizes before rivals.",
   "M": "Add an induction base and a gasket-replacement service, and win buyers who are replacing an old cooker.",
   "D": "Cut models and stop advertising."
  },
  "leafOwner": "Lohitam Metal Works (all as Tejasva)",
  "lines": [
   {
    "name": "Pressure cookers",
    "items": [
     [
      "3-litre cooker",
      1
     ],
     [
      "5-litre cooker",
      2
     ],
     [
      "8-litre cooker",
      1
     ]
    ]
   },
   {
    "name": "Cookware",
    "items": [
     [
      "Kadhai",
      3
     ],
     [
      "Tawa",
      2
     ]
    ]
   },
   {
    "name": "Electric kettles",
    "items": [
     [
      "Kettle",
      2
     ]
    ]
   },
   {
    "name": "Steel almirahs",
    "items": [
     [
      "Almirah",
      2
     ]
    ]
   }
  ],
  "depthItem": "5-litre cooker",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Steel almirahs",
  "leastWhy": "Almirahs are furniture: furniture shops, a different use and a different buyer moment. The other lines go on the same kitchenware shelf."
 },
 {
  "id": "B2",
  "brand": "Pavanika",
  "product": "BLDC ceiling fan",
  "owner": "Pavanika Electricals Ltd, Coimbatore.",
  "about": "Pavanika Electricals puts its own company name \"Pavanika\" on every fan, light and switch.",
  "plans": "Lights, switches and water heaters, all as Pavanika.",
  "tm": "No mark within one letter found for electrical goods.",
  "field": "Electricians said the name sounds like \"breeze\" and is easy to remember.",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, coined and distinctive, suggests breeze (pavan) without describing a fan, and it stretches across electricals.",
  "btype": "CORP",
  "btypeWhy": "The company's own name is the brand on everything: corporate branding.",
  "maker": "Pavanika Electricals Ltd",
  "address": "SF 212, SIDCO Industrial Estate, Kurichi, Coimbatore 641021",
  "common": "Ceiling fan (BLDC motor)",
  "qty": "1 N",
  "qtyBad": "1200 mm",
  "mrp": 3990,
  "extra": [
   "5-star energy label on the box",
   "Installation by an electrician recommended"
  ],
  "core": "A cool room at night with a lower electricity bill.",
  "actual": [
   "28-watt BLDC motor",
   "Remote with sleep mode",
   "Matte white blades",
   "Pavanika name on the motor cover"
  ],
  "aug": [
   "Free installation by a trained electrician",
   "3-year warranty with doorstep repair",
   "No-cost EMI for three months"
  ],
  "notes": [
   {
    "story": "Buyers compare power use, noise and price across shops and apps before buying.",
    "key": "SHOP",
    "aw": 88,
    "cmp": 3.0,
    "ins": 20
   },
   {
    "story": "A school chain buys 300 fans for its classrooms.",
    "key": "CAP",
    "why": "Long-lived equipment fixed in the school's buildings: a capital item."
   }
  ],
  "sales": [
   400,
   700,
   1200,
   1900,
   2700,
   3600
  ],
  "rivals": [
   2,
   4,
   8,
   14,
   22,
   30
  ],
  "g6": 33.3,
  "stage": "G",
  "moves": {
   "I": "Explain what BLDC means and why the bill falls, with demos in a few cities.",
   "G": "Add colours and sizes, train electricians and open new cities before rivals take them.",
   "M": "Win replacement buyers from rivals and cut cost per fan.",
   "D": "Cut models and keep only spares and service."
  },
  "leafOwner": "Pavanika Electricals",
  "lines": [
   {
    "name": "Fans",
    "items": [
     [
      "BLDC ceiling fan",
      4
     ],
     [
      "Regular ceiling fan",
      3
     ],
     [
      "Table fan",
      2
     ]
    ]
   },
   {
    "name": "Lights",
    "items": [
     [
      "LED bulb",
      3
     ],
     [
      "LED tube",
      2
     ]
    ]
   },
   {
    "name": "Switches",
    "items": [
     [
      "Modular switch",
      5
     ]
    ]
   },
   {
    "name": "Water heaters",
    "items": [
     [
      "Geyser",
      3
     ]
    ]
   },
   {
    "name": "Packaged tea",
    "items": [
     [
      "Tea",
      2
     ]
    ]
   }
  ],
  "depthItem": "BLDC ceiling fan",
  "width": 5,
  "length": 8,
  "depth": 4,
  "leastLine": "Packaged tea",
  "leastWhy": "Tea needs a food supplier and grocery shops; every other line is electrical and sells through the same electrical dealers."
 },
 {
  "id": "B3",
  "brand": "Jhoombuds",
  "product": "Wireless earbuds",
  "owner": "Dhwanik Audio Pvt Ltd, Delhi.",
  "about": "Dhwanik Audio gives each product its own brand; \"Dhwanik\" is only in the small print.",
  "plans": "Smartwatches and Bluetooth speakers next year, to carry the same name.",
  "tm": "No mark within one letter found for audio goods.",
  "field": "Young buyers liked the name for earbuds.",
  "verdict": "NARROW",
  "verdictWhy": "\"Buds\" names one product type. \"Jhoombuds smartwatch\" or \"Jhoombuds speaker\" sounds wrong, so the name will not stretch to the planned lines.",
  "btype": "IND",
  "btypeWhy": "The product has its own brand and the company stays in the background: individual branding.",
  "maker": "Dhwanik Audio Pvt Ltd (importer)",
  "address": "C-14, Okhla Industrial Area Phase 2, New Delhi 110020",
  "common": "Wireless earbuds",
  "qty": "1 pair",
  "qtyBad": "earbuds with case",
  "mrp": 1499,
  "country": "China",
  "extra": [
   "Charge fully before first use"
  ],
  "core": "Calls and music on the metro with no wires in my way.",
  "actual": [
   "Bluetooth 5.3 with a 30-hour case",
   "Noise reduction for calls",
   "Matte black with three ear-tip sizes",
   "Jhoombuds name on the case"
  ],
  "aug": [
   "1-year warranty with free pick-up",
   "Faulty pair replaced within 7 days",
   "Software updates through the app"
  ],
  "notes": [
   {
    "story": "Buyers watch reviews, compare three or four apps and wait for a sale.",
    "key": "SHOP",
    "aw": 70,
    "cmp": 3.2,
    "ins": 12
   },
   {
    "story": "Fans of the brand pre-book each new model and wait for it.",
    "key": "SPEC",
    "aw": 90,
    "cmp": 1.8,
    "ins": 41
   }
  ],
  "sales": [
   30000,
   45000,
   52000,
   55000,
   56000,
   55500
  ],
  "rivals": [
   60,
   120,
   180,
   200,
   190,
   180
  ],
  "g6": -0.9,
  "stage": "M",
  "moves": {
   "I": "Teach buyers what true wireless earbuds are, with demos at a few stores.",
   "G": "Open every app and city and add colours before rivals.",
   "M": "Add a budget version and new colours, win share from rivals, and cut cost.",
   "D": "Cut models, stop spending, and drop slow sellers."
  },
  "leafOwner": "Dhwanik Audio",
  "lines": [
   {
    "name": "Earbuds",
    "items": [
     [
      "Jhoombuds",
      3
     ]
    ]
   },
   {
    "name": "Speakers",
    "items": [
     [
      "Party speaker",
      2
     ],
     [
      "Mini speaker",
      4
     ]
    ]
   },
   {
    "name": "Smartwatches",
    "items": [
     [
      "Watch",
      2
     ]
    ]
   },
   {
    "name": "School bags",
    "items": [
     [
      "Bag",
      2
     ]
    ]
   }
  ],
  "depthItem": "Jhoombuds",
  "width": 4,
  "length": 5,
  "depth": 3,
  "leastLine": "School bags",
  "leastWhy": "Bags need a different supplier and shop; the other lines are gadgets sold on the same apps and counters."
 },
 {
  "id": "B4",
  "brand": "Deepra Glow",
  "product": "Smart LED bulb",
  "owner": "Deepra Lighting Ltd, Kolkata.",
  "about": "Deepra Lighting sells ordinary bulbs as \"Deepra\". The smart range is \"Deepra\" plus a new word, \"Glow\".",
  "plans": "Smart strip lights and smart plugs, all as Deepra Glow.",
  "tm": "No mark within one letter found for lighting.",
  "field": "Buyers said it sounds friendly and modern.",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, distinctive, \"Glow\" hints at mood lighting, and it stretches across the smart range.",
  "btype": "SUB",
  "btypeWhy": "Parent brand Deepra plus a new word for a new range: a sub-brand.",
  "maker": "Deepra Lighting Ltd",
  "address": "12 Taratala Road, Kolkata 700088",
  "common": "Smart LED bulb (9 W)",
  "qty": "1 N",
  "qtyBad": "9 W",
  "mrp": 699,
  "extra": [
   "Fits B22 holders",
   "Needs home Wi-Fi"
  ],
  "core": "The right light for every mood, switched from my phone.",
  "actual": [
   "9-watt bulb with 16 million colours",
   "Works with the phone app and voice speakers",
   "Fits the common B22 holder",
   "White box with the Deepra Glow name"
  ],
  "aug": [
   "2-year replacement warranty",
   "Set-up videos in Hindi and English",
   "Free app updates"
  ],
  "notes": [
   {
    "story": "Most buyers had never thought of a smart bulb until a friend showed one.",
    "key": "UNS",
    "aw": 30,
    "cmp": 2.0,
    "ins": 6
   },
   {
    "story": "Young flat-owners compare features and prices across apps before buying.",
    "key": "SHOP",
    "aw": 75,
    "cmp": 2.6,
    "ins": 10
   }
  ],
  "sales": [
   150,
   300,
   520,
   800,
   1150,
   1500
  ],
  "rivals": [
   3,
   6,
   12,
   20,
   28,
   35
  ],
  "g6": 30.4,
  "stage": "G",
  "moves": {
   "I": "Show what a smart bulb does with demos in a few stores.",
   "G": "Add wattages and a starter kit, open new cities and apps before rivals.",
   "M": "Win share with bundles and lower cost.",
   "D": "Cut models and keep spares only."
  },
  "leafOwner": "Deepra Lighting",
  "lines": [
   {
    "name": "Smart lighting",
    "items": [
     [
      "Deepra Glow bulb",
      3
     ],
     [
      "Glow strip light",
      2
     ],
     [
      "Smart plug",
      1
     ]
    ]
   },
   {
    "name": "Regular lighting",
    "items": [
     [
      "LED bulb",
      4
     ],
     [
      "LED batten",
      2
     ]
    ]
   },
   {
    "name": "Outdoor",
    "items": [
     [
      "Flood light",
      3
     ],
     [
      "Solar garden light",
      1
     ]
    ]
   },
   {
    "name": "Kitchen appliances",
    "items": [
     [
      "Mixer grinder",
      1
     ]
    ]
   }
  ],
  "depthItem": "Deepra Glow bulb",
  "width": 4,
  "length": 8,
  "depth": 3,
  "leastLine": "Kitchen appliances",
  "leastWhy": "A mixer grinder needs a motor plant and kitchen shops; the other lines are lighting for the same electrical shops."
 },
 {
  "id": "B5",
  "brand": "Veguvahan Dheema",
  "product": "Electric scooter",
  "owner": "Veguvahan Mobility Pvt Ltd, Bengaluru.",
  "about": "Veguvahan sells everything under \"Veguvahan\". This model adds a new word, \"Dheema\".",
  "plans": "Launch in Uttar Pradesh, Rajasthan and Delhi next.",
  "tm": "No mark within one letter found for vehicles.",
  "field": "Dealers in Jaipur smiled and asked whether the scooter is really that slow.",
  "verdict": "UNF",
  "verdictWhy": "\"Dheema\" means \"slow\" in Hindi. For a scooter sold in Hindi-speaking states, the name works against the product.",
  "btype": "SUB",
  "btypeWhy": "Parent brand Veguvahan plus a new word for one model: a sub-brand.",
  "maker": "Veguvahan Mobility Pvt Ltd",
  "address": "Plot 40, Bommasandra Industrial Area, Bengaluru 560099",
  "common": "Electric scooter",
  "qty": "1 N",
  "qtyBad": "1 scooter set",
  "mrp": 94999,
  "extra": [
   "Battery made in India",
   "Register with the RTO before riding"
  ],
  "core": "Cheap, easy rides to work and college every day.",
  "actual": [
   "Removable 2.5 kWh battery",
   "90 km on one charge",
   "Digital dashboard linked to the phone",
   "Three colours"
  ],
  "aug": [
   "3-year battery warranty",
   "Free charging at partner petrol pumps for a year",
   "Doorstep service vans"
  ],
  "notes": [
   {
    "story": "Buyers test-ride at four or five showrooms and compare range, price and subsidy.",
    "key": "SHOP",
    "aw": 65,
    "cmp": 4.0,
    "ins": 15
   },
   {
    "story": "A food-delivery fleet buys 500 scooters for its riders.",
    "key": "CAP",
    "why": "Vehicles the fleet uses for years to deliver its service: a capital item (accessory equipment)."
   }
  ],
  "sales": [
   20,
   60,
   150,
   300,
   480,
   650
  ],
  "rivals": [
   3,
   8,
   20,
   40,
   60,
   75
  ],
  "g6": 35.4,
  "stage": "G",
  "moves": {
   "I": "Run test rides and explain charging to first-time buyers.",
   "G": "Add showrooms, charging points and models in new cities before rivals.",
   "M": "Win switchers from rivals with lower prices and exchange offers, and cut cost.",
   "D": "Cut models and keep service only."
  },
  "leafOwner": "Veguvahan Mobility",
  "lines": [
   {
    "name": "Scooters",
    "items": [
     [
      "Veguvahan Dheema",
      3
     ],
     [
      "Cargo scooter",
      1
     ]
    ]
   },
   {
    "name": "Motorcycles",
    "items": [
     [
      "E-motorcycle",
      2
     ]
    ]
   },
   {
    "name": "Charging",
    "items": [
     [
      "Home charger",
      2
     ],
     [
      "Battery swap pass",
      1
     ]
    ]
   },
   {
    "name": "Cooking oil",
    "items": [
     [
      "Groundnut oil",
      2
     ]
    ]
   }
  ],
  "depthItem": "Veguvahan Dheema",
  "width": 4,
  "length": 6,
  "depth": 3,
  "leastLine": "Cooking oil",
  "leastWhy": "Cooking oil has nothing in common with vehicles: plant, shops and buyer need all differ."
 },
 {
  "id": "B6",
  "brand": "Shuddhika",
  "product": "RO water purifier",
  "owner": "Neeramrit Appliances Ltd, Chennai.",
  "about": "Neeramrit sells purifiers, filters and softeners, all as \"Shuddhika\". \"Neeramrit\" is not on the front.",
  "plans": "Water softeners and spare filters, all as Shuddhika.",
  "tm": "No mark within one letter found for water purifiers.",
  "field": "Buyers said it sounds pure and trustworthy.",
  "verdict": "KEEP",
  "verdictWhy": "Easy to say, coined, suggests purity (shuddh) without describing the machine, and it stretches across water products.",
  "btype": "FAM",
  "btypeWhy": "One brand name, not the company's, across the whole range: family or umbrella branding.",
  "maker": "Neeramrit Appliances Ltd",
  "address": "No 8, SIDCO Industrial Estate, Ambattur, Chennai 600098",
  "common": "Water purifier (RO plus UV)",
  "qty": "1 N",
  "qtyBad": "7 litre",
  "mrp": 14500,
  "extra": [
   "Installation by our technician only",
   "Change filters every 12 months"
  ],
  "core": "Safe drinking water for my family every day, without boiling.",
  "actual": [
   "7-litre tank with RO and UV",
   "Wall-mounted white and blue body",
   "Mineral cartridge",
   "Shuddhika name on the front"
  ],
  "aug": [
   "Free installation and water test",
   "Maintenance contract with three visits a year",
   "Filter-change reminders by SMS"
  ],
  "notes": [
   {
    "story": "Families compare four or five brands, read reviews and ask the technician.",
    "key": "SHOP",
    "aw": 78,
    "cmp": 3.1,
    "ins": 22
   },
   {
    "story": "In a hill town, most families think their tap water is fine and never look for a purifier.",
    "key": "UNS",
    "aw": 30,
    "cmp": 2.2,
    "ins": 5
   }
  ],
  "sales": [
   4000,
   4300,
   4500,
   4600,
   4650,
   4600
  ],
  "rivals": [
   40,
   45,
   48,
   50,
   50,
   49
  ],
  "g6": -1.1,
  "stage": "M",
  "moves": {
   "I": "Explain why tap water needs treating, with free water tests.",
   "G": "Open new cities and add models before rivals.",
   "M": "Win replacement buyers, sell maintenance contracts, and reach new towns.",
   "D": "Cut models and keep the service business."
  },
  "leafOwner": "Neeramrit Appliances (all as Shuddhika)",
  "lines": [
   {
    "name": "Purifiers",
    "items": [
     [
      "RO purifier",
      3
     ],
     [
      "UV purifier",
      2
     ]
    ]
   },
   {
    "name": "Filters",
    "items": [
     [
      "Spare cartridge set",
      4
     ]
    ]
   },
   {
    "name": "Softeners",
    "items": [
     [
      "Whole-house softener",
      2
     ]
    ]
   },
   {
    "name": "Ghee",
    "items": [
     [
      "Desi ghee",
      2
     ]
    ]
   }
  ],
  "depthItem": "RO purifier",
  "width": 4,
  "length": 5,
  "depth": 3,
  "leastLine": "Ghee",
  "leastWhy": "Ghee is food: a different plant, supplier and shop. \"Pure\" does not make it fit a water-machine range."
 },
 {
  "id": "C1",
  "brand": "FireOut Home",
  "product": "Home fire extinguisher",
  "owner": "Agnirodh Safety Systems Pvt Ltd, Ahmedabad.",
  "about": "Agnirodh gives each product its own name; \"Agnirodh\" is only in the small print.",
  "plans": "No other products planned under this name.",
  "tm": "Many sellers already use \"fire out\" on safety goods; no single owner.",
  "field": "The sales team says the name \"says it all\".",
  "verdict": "DESC",
  "verdictWhy": "\"Fire\", \"out\" and \"home\" only describe what the product does and where. It is hard to protect, and rivals can use the same words.",
  "btype": "IND",
  "btypeWhy": "The product has its own name, not the company's: individual branding.",
  "maker": "Agnirodh Safety Systems Pvt Ltd",
  "address": "Plot 55, Phase 2, GIDC Vatva, Ahmedabad 382445",
  "common": "Fire extinguisher (ABC dry powder)",
  "qty": "1 kg",
  "qtyBad": "1 cylinder",
  "mrp": 1350,
  "extra": [
   "Check the pressure gauge every month",
   "ISI marked"
  ],
  "core": "Put out a small kitchen fire before it spreads.",
  "actual": [
   "1 kg ABC dry powder",
   "Red cylinder with a pressure gauge",
   "Wall bracket in the box",
   "FireOut Home name on the label"
  ],
  "aug": [
   "Free refill once a year for three years",
   "Video lesson on how to use it",
   "Free fire-safety check of your kitchen"
  ],
  "notes": [
   {
    "story": "Almost nobody plans to buy one; most homes never think about it until a fire in the building.",
    "key": "UNS",
    "aw": 12,
    "cmp": 1.5,
    "ins": 3
   },
   {
    "story": "A shopping mall's maintenance team buys 400 refills every year.",
    "key": "SUP",
    "why": "Refills keep the mall's safety equipment working: maintenance supplies and services."
   }
  ],
  "sales": [
   8,
   9,
   11,
   12,
   14,
   16
  ],
  "rivals": [
   2,
   2,
   2,
   3,
   3,
   3
  ],
  "g6": 14.3,
  "stage": "I",
  "moves": {
   "I": "Show families why they need one: demos in housing societies and with fire services.",
   "G": "Add sizes and open new cities before rivals.",
   "M": "Win share from rivals and cut cost per unit.",
   "D": "Cut sizes and keep refills only."
  },
  "leafOwner": "Agnirodh Safety Systems",
  "lines": [
   {
    "name": "Extinguishers",
    "items": [
     [
      "FireOut Home 1 kg",
      1
     ],
     [
      "2 kg extinguisher",
      1
     ],
     [
      "Car extinguisher",
      2
     ]
    ]
   },
   {
    "name": "Alarms",
    "items": [
     [
      "Smoke alarm",
      2
     ],
     [
      "Gas leak alarm",
      1
     ]
    ]
   },
   {
    "name": "Services",
    "items": [
     [
      "Annual refill plan",
      1
     ]
    ]
   },
   {
    "name": "Party goods",
    "items": [
     [
      "Birthday candles",
      3
     ]
    ]
   }
  ],
  "depthItem": "FireOut Home 1 kg",
  "width": 4,
  "length": 7,
  "depth": 1,
  "leastLine": "Party goods",
  "leastWhy": "Candles sell in party shops to a different need, and they clash with a fire-safety brand. The other lines all keep homes safe from fire."
 },
 {
  "id": "C2",
  "brand": "SareeSutra",
  "product": "Handloom silk saree",
  "owner": "SareeSutra Textiles Pvt Ltd, Varanasi.",
  "about": "The company's own name \"SareeSutra\" is on every product it sells.",
  "plans": "Menswear, dress material and home linen next year, all as SareeSutra.",
  "tm": "No mark within one letter found for textiles.",
  "field": "Brides liked the name.",
  "verdict": "NARROW",
  "verdictWhy": "\"Saree\" names one product type. \"SareeSutra kurta for men\" or \"SareeSutra bedsheet\" will not work, so the name does not stretch to the plans.",
  "btype": "CORP",
  "btypeWhy": "The company's own name is the brand on everything: corporate branding.",
  "maker": "SareeSutra Textiles Pvt Ltd",
  "address": "S 8/412, Lallapura, Varanasi 221002",
  "common": "Handloom silk saree with blouse piece",
  "qty": "1 N (6.3 m with blouse piece)",
  "qtyBad": "1 piece",
  "mrp": 18500,
  "extra": [
   "Dry clean only",
   "Handloom mark on the tag"
  ],
  "core": "To look and feel my best at my wedding.",
  "actual": [
   "Pure mulberry silk, 6.3 m with blouse piece",
   "Hand-woven zari border",
   "Handloom mark on the tag",
   "Cloth bag with the SareeSutra name"
  ],
  "aug": [
   "Free fall and pico stitching",
   "Border repair free within a year",
   "Video call with the weaver before buying"
  ],
  "notes": [
   {
    "story": "Brides and their mothers travel to the brand's store, ask for it by name and wait weeks for a weave.",
    "key": "SPEC",
    "aw": 95,
    "cmp": 1.5,
    "ins": 55
   },
   {
    "story": "Festive buyers visit five or six shops and compare weave, colour and price.",
    "key": "SHOP",
    "aw": 90,
    "cmp": 4.5,
    "ins": 10
   }
  ],
  "sales": [
   900,
   820,
   760,
   840,
   780,
   700
  ],
  "rivals": [
   120,
   115,
   110,
   112,
   108,
   100
  ],
  "g6": -10.3,
  "stage": "D",
  "moves": {
   "I": "Teach buyers what handloom silk is, with exhibitions.",
   "G": "Open stores in new cities fast and add colours.",
   "M": "Find new buyers abroad and online and add lighter, cheaper weaves.",
   "D": "Cut the range to the best-loved weaves, serve loyal wedding buyers, and spend less."
  },
  "leafOwner": "SareeSutra Textiles",
  "lines": [
   {
    "name": "Sarees",
    "items": [
     [
      "Silk saree",
      5
     ],
     [
      "Cotton saree",
      6
     ],
     [
      "Georgette saree",
      4
     ]
    ]
   },
   {
    "name": "Dress material",
    "items": [
     [
      "Salwar suit set",
      3
     ]
    ]
   },
   {
    "name": "Home linen",
    "items": [
     [
      "Cushion covers",
      4
     ]
    ]
   },
   {
    "name": "Menswear",
    "items": [
     [
      "Kurta",
      3
     ]
    ]
   },
   {
    "name": "Phone covers",
    "items": [
     [
      "Phone cover",
      3
     ]
    ]
   }
  ],
  "depthItem": "Silk saree",
  "width": 5,
  "length": 7,
  "depth": 5,
  "leastLine": "Phone covers",
  "leastWhy": "Phone covers need a plastics supplier and phone shops; the other lines are textiles from the same looms and stores."
 },
 {
  "id": "C3",
  "brand": "Sinchora",
  "product": "Solar water pump",
  "owner": "Sinchora Pumps Ltd, Rajkot.",
  "about": "Sinchora Pumps puts its company name on every product.",
  "plans": "Electric pumps and pipes, all as Sinchora.",
  "tm": "Found \"Sinchoro\", registered by another company for pumps.",
  "field": "Farmers said the name sounds like \"irrigation\" (sinchai).",
  "verdict": "CLOSE",
  "verdictWhy": "\"Sinchora\" is one letter from \"Sinchoro\", already registered for pumps. Expect a legal notice and confused farmers.",
  "btype": "CORP",
  "btypeWhy": "The company's own name is the brand on every product: corporate branding.",
  "maker": "Sinchora Pumps Ltd",
  "address": "Survey 210, GIDC Metoda, Rajkot 360021",
  "common": "Solar water pump set (3 HP)",
  "qty": "1 set",
  "qtyBad": "3 HP",
  "mrp": 245000,
  "extra": [
   "Installation by an authorised dealer",
   "Keep panels clean"
  ],
  "core": "Water my fields in the day without diesel or power cuts.",
  "actual": [
   "3 HP submersible pump",
   "Controller with dry-run protection",
   "Panel frame that tilts with the season",
   "Sinchora name on the controller"
  ],
  "aug": [
   "Free installation and borewell check",
   "5-year warranty with service in the village",
   "Help with subsidy paperwork"
  ],
  "notes": [
   {
    "story": "A farmer buys one set to irrigate 5 acres of cotton.",
    "key": "CAP",
    "why": "A farm is a business. Long-lived equipment installed on the farm is a capital item (installation)."
   },
   {
    "story": "A pump-set assembler buys 2,000 Sinchora motors a year to build its own pump sets.",
    "key": "MAT",
    "why": "The motor becomes part of another firm's product: materials and parts (component part)."
   }
  ],
  "sales": [
   10,
   18,
   30,
   45,
   60,
   75
  ],
  "rivals": [
   4,
   6,
   9,
   12,
   15,
   18
  ],
  "g6": 25.0,
  "stage": "G",
  "moves": {
   "I": "Run demo farms so farmers see a solar pump working.",
   "G": "Add sizes, dealers and village service before rivals arrive.",
   "M": "Win replacement buyers and cut cost per set.",
   "D": "Cut models and keep service only."
  },
  "leafOwner": "Sinchora Pumps",
  "lines": [
   {
    "name": "Solar pumps",
    "items": [
     [
      "3 HP solar pump",
      2
     ],
     [
      "5 HP solar pump",
      2
     ]
    ]
   },
   {
    "name": "Electric pumps",
    "items": [
     [
      "Monoblock pump",
      3
     ],
     [
      "Submersible pump",
      4
     ]
    ]
   },
   {
    "name": "Pipes",
    "items": [
     [
      "HDPE pipe",
      5
     ]
    ]
   },
   {
    "name": "Event services",
    "items": [
     [
      "Wedding tent hire",
      1
     ]
    ]
   }
  ],
  "depthItem": "3 HP solar pump",
  "width": 4,
  "length": 6,
  "depth": 2,
  "leastLine": "Event services",
  "leastWhy": "Tent hire is a service for a different buyer and need; the other lines are farm water equipment sold by the same dealers."
 },
 {
  "id": "C4",
  "brand": "Grhrksk",
  "product": "Smoke alarm",
  "owner": "Grihkosh Stores (a home-improvement chain); made by a contract maker.",
  "about": "Made by a contract maker abroad; owned and sold only by the Grihkosh home-improvement chain as its own label.",
  "plans": "Door locks and CCTV cameras under the same label.",
  "tm": "No mark within one letter found.",
  "field": "Store staff could not say the name and called it \"that safety thing\".",
  "verdict": "HARD",
  "verdictWhy": "\"Grhrksk\" is \"ghar raksha\" with the vowels removed: a run of consonants nobody can read aloud or remember.",
  "btype": "PL",
  "btypeWhy": "A retailer's own label made by another firm: private label.",
  "maker": "Imported for Grihkosh Stores by Grihkosh Retail Pvt Ltd",
  "address": "4th floor, 22 Linking Road, Bandra West, Mumbai 400050",
  "common": "Smoke alarm (battery)",
  "qty": "1 N",
  "qtyBad": "1 alarm with battery",
  "mrp": 1199,
  "country": "Vietnam",
  "extra": [
   "Test the alarm every month",
   "Sold only at Grihkosh stores"
  ],
  "core": "Wake my family if a fire starts at night.",
  "actual": [
   "85 dB alarm",
   "Sealed battery that lasts 10 years",
   "Test button",
   "White box with the name"
  ],
  "aug": [
   "Free fitting with the first order",
   "Replacement within 2 years",
   "Installation video and helpline"
  ],
  "notes": [
   {
    "story": "Very few families know they need one; most have never seen it in a home.",
    "key": "UNS",
    "aw": 10,
    "cmp": 1.2,
    "ins": 2
   },
   {
    "story": "A builder fits 800 alarms into the flats of a new housing project.",
    "key": "MAT",
    "why": "The alarm becomes part of the flat the builder sells: materials and parts (component part)."
   }
  ],
  "sales": [
   5,
   6,
   8,
   9,
   12,
   15
  ],
  "rivals": [
   1,
   1,
   2,
   2,
   3,
   3
  ],
  "g6": 25.0,
  "stage": "I",
  "moves": {
   "I": "Explain the danger and show the alarm in homes, with fitting included.",
   "G": "Add models and open new cities before rivals.",
   "M": "Win share from rivals and cut cost.",
   "D": "Cut models and keep replacements only."
  },
  "leafOwner": "Grihkosh own labels",
  "lines": [
   {
    "name": "Home safety",
    "items": [
     [
      "Smoke alarm",
      2
     ],
     [
      "Door lock",
      3
     ],
     [
      "CCTV camera",
      2
     ]
    ]
   },
   {
    "name": "Tools",
    "items": [
     [
      "Drill",
      2
     ],
     [
      "Tool kit",
      1
     ]
    ]
   },
   {
    "name": "Paint",
    "items": [
     [
      "Wall paint",
      6
     ]
    ]
   },
   {
    "name": "Frozen food",
    "items": [
     [
      "Frozen peas",
      2
     ]
    ]
   }
  ],
  "depthItem": "Smoke alarm",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Frozen food",
  "leastWhy": "Frozen food needs freezers, a food supplier and grocery shoppers; the other lines are home improvement for the same store."
 },
 {
  "id": "C5",
  "brand": "Dhruvcem",
  "product": "Cement",
  "owner": "Dhruvcem Ltd, Satna.",
  "about": "The company name \"Dhruvcem\" is on everything it sells.",
  "plans": "Wall putty, tile adhesive and paints, all as Dhruvcem.",
  "tm": "No mark within one letter found for building materials.",
  "field": "Masons liked the name for cement.",
  "verdict": "NARROW",
  "verdictWhy": "\"Cem\" says cement. \"Dhruvcem paint\" or \"Dhruvcem tile adhesive\" sounds odd, so the name will not stretch to the planned lines.",
  "btype": "CORP",
  "btypeWhy": "The company's own name is the brand on everything: corporate branding.",
  "maker": "Dhruvcem Ltd",
  "address": "Works: Village Itaura, Satna 485001",
  "common": "Portland pozzolana cement",
  "qty": "50 kg",
  "qtyBad": "1 bag",
  "mrp": 410,
  "usp": "8.20",
  "uspUnit": "kg",
  "extra": [
   "Use within 90 days of manufacture",
   "Store off the ground"
  ],
  "core": "A strong house that will last for my children.",
  "actual": [
   "50 kg bag of PPC cement",
   "Water-resistant laminated bag",
   "Strength grade printed on the bag",
   "Dhruvcem name with a star mark"
  ],
  "aug": [
   "Free site visit by a civil engineer",
   "Mason training camps",
   "30-day credit for builders"
  ],
  "notes": [
   {
    "story": "Families building one house ask masons and visit three dealers to compare brand, price and delivery.",
    "key": "SHOP",
    "aw": 95,
    "cmp": 3.0,
    "ins": 20
   },
   {
    "story": "A maker of concrete blocks buys 2,000 bags a month for its block plant.",
    "key": "MAT",
    "why": "The cement becomes part of the blocks it sells: materials and parts."
   }
  ],
  "sales": [
   5200,
   5450,
   5700,
   5900,
   6050,
   6150
  ],
  "rivals": [
   35,
   36,
   36,
   37,
   37,
   37
  ],
  "g6": 1.7,
  "stage": "M",
  "moves": {
   "I": "Explain what PPC cement is with demonstration sites.",
   "G": "Open new states and dealers fast before rivals.",
   "M": "Win dealers and masons from rivals, add services such as site visits, and cut cost.",
   "D": "Cut grades and keep loyal dealers only."
  },
  "leafOwner": "Dhruvcem Ltd",
  "lines": [
   {
    "name": "Cement",
    "items": [
     [
      "PPC 50 kg",
      1
     ],
     [
      "OPC 53 grade",
      2
     ],
     [
      "White cement",
      3
     ]
    ]
   },
   {
    "name": "Building products",
    "items": [
     [
      "Wall putty",
      3
     ],
     [
      "Tile adhesive",
      2
     ]
    ]
   },
   {
    "name": "Ready-mix concrete",
    "items": [
     [
      "RMC",
      4
     ]
    ]
   },
   {
    "name": "Sports goods",
    "items": [
     [
      "Cricket bat",
      2
     ]
    ]
   }
  ],
  "depthItem": "OPC 53 grade",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Sports goods",
  "leastWhy": "Cricket bats need a different plant and sports shops; the other lines are building materials sold to the same builders and dealers."
 },
 {
  "id": "C6",
  "brand": "Rapid Charger",
  "product": "Phone charger",
  "owner": "Bazaarvan (an online marketplace); made by a contract maker abroad.",
  "about": "Made by a contract maker abroad; owned and sold only by the Bazaarvan marketplace under its own \"Bazaarvan Basics\" label.",
  "plans": "Cables and power banks under the same label.",
  "tm": "Many sellers use \"rapid charger\" for chargers; no single owner.",
  "field": "The marketplace team says buyers search for these words anyway.",
  "verdict": "DESC",
  "verdictWhy": "\"Rapid\" and \"charger\" only describe the goods. It cannot be protected, and every seller can use the same words.",
  "btype": "PL",
  "btypeWhy": "A marketplace's own label made by another firm: private label.",
  "maker": "Imported for Bazaarvan by Bazaarvan Retail Pvt Ltd",
  "address": "Tower B, 5th floor, Sector 62, Noida 201309",
  "common": "USB-C phone charger (20 W)",
  "qty": "1 N",
  "qtyBad": "20 W",
  "mrp": 799,
  "country": "China",
  "extra": [
   "Use indoors only",
   "Sold only on Bazaarvan"
  ],
  "core": "My phone full before I leave home.",
  "actual": [
   "20-watt USB-C charger",
   "Over-heat protection",
   "Compact white body",
   "Rapid Charger name with the Bazaarvan Basics tag"
  ],
  "aug": [
   "10-day easy returns on the marketplace",
   "6-month replacement warranty",
   "Same-day delivery in 30 cities"
  ],
  "notes": [
   {
    "story": "Buyers type “charger” in the app and take the first one with good stars.",
    "key": "CONV",
    "aw": 90,
    "cmp": 1.0,
    "ins": 3
   },
   {
    "story": "A phone maker buys 1 lakh chargers a month to pack in every phone box.",
    "key": "MAT",
    "why": "The charger becomes part of what the phone maker sells: materials and parts (component part)."
   }
  ],
  "sales": [
   2000,
   3500,
   5500,
   7500,
   9500,
   11500
  ],
  "rivals": [
   10,
   25,
   50,
   80,
   110,
   130
  ],
  "g6": 21.1,
  "stage": "G",
  "moves": {
   "I": "Explain what fast charging is with in-store demos.",
   "G": "Add wattages and cables and win every app and city before rivals.",
   "M": "Win share with price and bundles, and cut cost.",
   "D": "Cut models and keep the best seller only."
  },
  "leafOwner": "Bazaarvan Basics",
  "lines": [
   {
    "name": "Phone gear",
    "items": [
     [
      "Rapid Charger",
      2
     ],
     [
      "Cables",
      3
     ],
     [
      "Power bank",
      2
     ]
    ]
   },
   {
    "name": "Home linen",
    "items": [
     [
      "Bedsheets",
      5
     ],
     [
      "Towels",
      3
     ]
    ]
   },
   {
    "name": "Kitchen storage",
    "items": [
     [
      "Storage jars",
      4
     ]
    ]
   },
   {
    "name": "Car tyres",
    "items": [
     [
      "Tyre",
      2
     ]
    ]
   }
  ],
  "depthItem": "Rapid Charger",
  "width": 4,
  "length": 7,
  "depth": 2,
  "leastLine": "Car tyres",
  "leastWhy": "Tyres need fitting, a different supplier and a different buyer need; the other lines are small goods shipped in the same parcels."
 }
];
})(typeof window !== 'undefined' ? window : globalThis);
