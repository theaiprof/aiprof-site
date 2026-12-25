/* SIM-020 Gate to Galli: Rate List content bank (S14 14.9). Every firm, product and number is invented and illustrative.
   Public by design: buyer groups and lesson lines are visible here, which is fine for self-practice.
   Money is in rupees; files whose MRP maximum is under Rs 50 are worked in paise by the engine.
   "reference" is a plan that meets the target, used by tests/engine_test.js; it is never shown to players. */
(function (G) {
  'use strict';
  var FILES = [
 {
  "id": "F01",
  "brand": "Girikot Cement",
  "product": "PPC cement, 50 kg bag",
  "unit": "bag",
  "mrpMin": 300,
  "mrpMax": 450,
  "mrpStep": 5,
  "costSteps": [
   {
    "upTo": 6000,
    "cost": 260
   },
   {
    "upTo": 15000,
    "cost": 240
   },
   {
    "upTo": null,
    "cost": 225
   }
  ],
  "cap": 8000,
  "floorStated": 225,
  "objective": "Market share",
  "targetText": {
   "A": "our units are at least 55% of all units sold (ours plus the rival's)",
   "B": "our units are at least 60% of all units sold (ours plus the rival's)"
  },
  "target": {
   "A": 55,
   "B": 60
  },
  "mustServe": [
   "T",
   "V"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Direct to builders",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 20,
    "setup": 40000,
    "capW": 2000,
    "pays": 0
   },
   "MP": {
    "available": false,
    "reason": "A 50 kg bag cannot go as a parcel."
   },
   "MT": {
    "available": false,
    "reason": "Chain stores do not stock cement."
   },
   "DS": {
    "available": true,
    "name": "Stockist and dealers",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Dealer",
      "pct": 5
     },
     {
      "name": "Stockist",
      "pct": 3
     }
    ],
    "logistics": 25,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "C&F agent chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village dealer",
      "pct": 5
     },
     {
      "name": "Sub-stockist",
      "pct": 3
     },
     {
      "name": "C&F agent",
      "pct": 2
     }
    ],
    "logistics": 40,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": false,
    "reason": "Cement is not sold door to door."
   }
  },
  "markets": {
   "A": {
    "brief": "An old brand sells at Rs 380 everywhere. Masons trust it a little more.",
    "rival": {
     "from": 1,
     "price": 380,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -20
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 4000,
      "v": 400
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 3000,
      "v": 370
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 2000,
      "v": 390
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 3000,
      "v": 380
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 3000,
      "v": 375
     },
     {
      "id": "A6",
      "area": "V",
      "wave": 2,
      "n": 2000,
      "v": 370
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 2000,
      "v": 365
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 3000,
      "v": 360
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "DS",
      "RS"
     ],
     "mrp": [
      355,
      355,
      355
     ],
     "sold": 21000,
     "rival": 1000,
     "tdg": 0,
     "ns": 1000,
     "profit": 1160500,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "An old brand sells at Rs 360 in the City and Town but has no dealer in the villages.",
    "rival": {
     "from": 1,
     "price": 360,
     "areas": [
      "C",
      "T"
     ],
     "gap": -10
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 3000,
      "v": 390
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 3000,
      "v": 380
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 1,
      "n": 1500,
      "v": 380
     },
     {
      "id": "B4",
      "area": "C",
      "wave": 2,
      "n": 3000,
      "v": 370
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 2000,
      "v": 365
     },
     {
      "id": "B6",
      "area": "V",
      "wave": 2,
      "n": 3000,
      "v": 375
     },
     {
      "id": "B7",
      "area": "V",
      "wave": 3,
      "n": 3000,
      "v": 360
     },
     {
      "id": "B8",
      "area": "T",
      "wave": 3,
      "n": 2000,
      "v": 350
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "DS",
      "RS"
     ],
     "mrp": [
      340,
      340,
      340
     ],
     "sold": 19000,
     "rival": 0,
     "tdg": 0,
     "ns": 1500,
     "profit": 708500,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Masons compared you with the old brand at its price. Above about Rs 360 they bought the brand they knew: in a commodity, the going rate sets your ceiling.",
   "place": "Most lost bags were in the Town and villages, where builders found no Girikot dealer. Cement share is won bag by bag at the dealer counter.",
   "objective": "Share objective: a price at or a little under the going rate, plus dealers wherever the rival sells. Cement margins are thin, so heavy bags punish long trips."
  }
 },
 {
  "id": "F02",
  "brand": "Kesumi Shampoo",
  "product": "Shampoo sachet, 8 ml",
  "unit": "sachet",
  "mrpMin": 1,
  "mrpMax": 5,
  "mrpStep": 0.5,
  "costSteps": [
   {
    "upTo": 200000,
    "cost": 0.7
   },
   {
    "upTo": 500000,
    "cost": 0.55
   },
   {
    "upTo": null,
    "cost": 0.45
   }
  ],
  "cap": 400000,
  "floorStated": 0.45,
  "objective": "Village reach",
  "targetText": {
   "A": "at least 45% of Village buyers buy ours",
   "B": "at least 35% of Village buyers buy ours"
  },
  "target": {
   "A": 45,
   "B": 35
  },
  "mustServe": [
   "V"
  ],
  "routes": {
   "DR": {
    "available": false,
    "reason": "One sachet is too small a sale to deliver from the factory."
   },
   "MP": {
    "available": false,
    "reason": "A Rs 2 sachet cannot carry a parcel fee."
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 0.03,
    "setup": 20000,
    "capW": 60000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 0.05,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 0.1,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Village women agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 15
     }
    ],
    "logistics": 0.05,
    "setup": 30000,
    "capW": 50000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "Bottles sell in the City. Villages buy a sachet when they can spare the coins.",
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 150000,
      "v": 3.5
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 100000,
      "v": 2.5
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 100000,
      "v": 2.5
     },
     {
      "id": "A4",
      "area": "T",
      "wave": 2,
      "n": 150000,
      "v": 2
     },
     {
      "id": "A5",
      "area": "V",
      "wave": 2,
      "n": 200000,
      "v": 2
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 2,
      "n": 100000,
      "v": 2
     },
     {
      "id": "A7",
      "area": "V",
      "wave": 3,
      "n": 250000,
      "v": 1.5
     },
     {
      "id": "A8",
      "area": "T",
      "wave": 3,
      "n": 100000,
      "v": 1.5
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RS"
     ],
     "mrp": [
      2.5,
      2,
      1.5
     ],
     "sold": 1100000,
     "rival": 0,
     "tdg": 0,
     "ns": 50000,
     "profit": 1125000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "A rival sachet sells at Rs 2 in the Town and villages from Wave 2.",
    "rival": {
     "from": 2,
     "price": 2,
     "areas": [
      "T",
      "V"
     ],
     "gap": 0
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 120000,
      "v": 3
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 120000,
      "v": 2.5
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 1,
      "n": 150000,
      "v": 2
     },
     {
      "id": "B4",
      "area": "C",
      "wave": 2,
      "n": 80000,
      "v": 2.5
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 120000,
      "v": 2
     },
     {
      "id": "B6",
      "area": "V",
      "wave": 2,
      "n": 200000,
      "v": 2
     },
     {
      "id": "B7",
      "area": "V",
      "wave": 3,
      "n": 200000,
      "v": 1.5
     },
     {
      "id": "B8",
      "area": "T",
      "wave": 3,
      "n": 80000,
      "v": 1.5
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RS"
     ],
     "mrp": [
      2.5,
      2,
      1.5
     ],
     "sold": 920000,
     "rival": 0,
     "tdg": 0,
     "ns": 150000,
     "profit": 901000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Village homes spend coins, not notes. A sachet priced for the City stays on the village shelf.",
   "place": "Village homes found nothing to buy. The super-stockist chain reaches villages one Wave late; village agents reach them at once but only a few at a time.",
   "objective": "Village reach objective: a low, round price, a three-level chain or agents to carry it, and enough capacity left for the villages after the City."
  }
 },
 {
  "id": "F03",
  "brand": "Nabzo Band",
  "product": "Fitness band with heart-rate sensor",
  "unit": "band",
  "mrpMin": 1500,
  "mrpMax": 6000,
  "mrpStep": 100,
  "costSteps": [
   {
    "upTo": null,
    "cost": 1400
   }
  ],
  "cap": 1500,
  "floorStated": 1400,
  "objective": "Return on spend",
  "targetText": {
   "A": "profit is at least 100% of spend (making cost plus route setup)",
   "B": "profit is at least 70% of spend (making cost plus route setup)"
  },
  "target": {
   "A": 100,
   "B": 70
  },
  "mustServe": [
   "C"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own website",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 120,
    "setup": 50000,
    "capW": 800,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 80,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Electronics chains",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 30,
    "setup": 100000,
    "capW": 600,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and mobile shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 40,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 60,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": false,
    "reason": "Village agents cannot demonstrate a gadget."
   }
  },
  "markets": {
   "A": {
    "brief": "Nobody else sells a band like this yet. Copies follow wherever prices stay high.",
    "copies": {
     "threshold": 2500,
     "cut": 600
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 500,
      "v": 4500
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 1000,
      "v": 3500
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 300,
      "v": 3000
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 1500,
      "v": 2800
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 800,
      "v": 2500
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 3,
      "n": 2000,
      "v": 2200
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 1500,
      "v": 2000
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 1000,
      "v": 1600
     }
    ],
    "reference": {
     "routes": [
      "DR"
     ],
     "mrp": [
      4300,
      3200,
      2100
     ],
     "sold": 2100,
     "rival": 0,
     "tdg": 2000,
     "ns": 4500,
     "profit": 3148000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "A big brand launches a similar band at Rs 2,500 in Wave 3.",
    "rival": {
     "from": 3,
     "price": 2500,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -200
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 700,
      "v": 4000
     },
     {
      "id": "B2",
      "area": "C",
      "wave": 1,
      "n": 800,
      "v": 3200
     },
     {
      "id": "B3",
      "area": "T",
      "wave": 1,
      "n": 400,
      "v": 2800
     },
     {
      "id": "B4",
      "area": "C",
      "wave": 2,
      "n": 1200,
      "v": 3000
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 800,
      "v": 2600
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 3,
      "n": 1500,
      "v": 2600
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 1200,
      "v": 2300
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 800,
      "v": 1700
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      3200,
      2600,
      2600
     ],
     "sold": 3000,
     "rival": 2700,
     "tdg": 0,
     "ns": 1700,
     "profit": 3445000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Buyers who found the band too dear waited one Wave or left. In Market A, a Wave 2 MRP of Rs 2,500 or more brought copies, and every buyer valued the band Rs 600 less; in Market B a big brand arrived at Rs 2,500.",
   "place": "Buyers were lost because the band ran out (1,500 a Wave) or because no route reached them. A skim price matches short capacity; a low price sells out faster.",
   "objective": "Return objective with a new, uncopied gadget: skim. Start high for the keen City buyers, step the MRP down each Wave, and get down before copies arrive."
  }
 },
 {
  "id": "F04",
  "brand": "Ujalika Solar Lantern",
  "product": "Solar lantern with phone charger",
  "unit": "lantern",
  "mrpMin": 500,
  "mrpMax": 1500,
  "mrpStep": 50,
  "costSteps": [
   {
    "upTo": 3000,
    "cost": 650
   },
   {
    "upTo": 8000,
    "cost": 550
   },
   {
    "upTo": null,
    "cost": 480
   }
  ],
  "cap": 4000,
  "floorStated": 480,
  "objective": "Village reach",
  "targetText": {
   "A": "at least 70% of Village buyers buy ours",
   "B": "at least 60% of Village buyers buy ours"
  },
  "target": {
   "A": 70,
   "B": 60
  },
  "mustServe": [
   "V"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own showroom",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 40,
    "setup": 30000,
    "capW": 500,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 90,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 20,
    "setup": 40000,
    "capW": 500,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and electrical shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 25,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 45,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Village solar agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 15
     }
    ],
    "logistics": 20,
    "setup": 60000,
    "capW": 1000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "Villages lose power most evenings. City homes want a backup light only.",
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 800,
      "v": 700
     },
     {
      "id": "A2",
      "area": "V",
      "wave": 1,
      "n": 2000,
      "v": 950
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 1000,
      "v": 800
     },
     {
      "id": "A4",
      "area": "V",
      "wave": 2,
      "n": 3000,
      "v": 850
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 1000,
      "v": 700
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 2,
      "n": 800,
      "v": 550
     },
     {
      "id": "A7",
      "area": "V",
      "wave": 3,
      "n": 3000,
      "v": 750
     },
     {
      "id": "A8",
      "area": "T",
      "wave": 3,
      "n": 800,
      "v": 600
     }
    ],
    "reference": {
     "routes": [
      "RS",
      "RA"
     ],
     "mrp": [
      1000,
      900,
      750
     ],
     "sold": 6000,
     "rival": 0,
     "tdg": 2800,
     "ns": 3600,
     "profit": 22000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "A charity sells a basic lantern at Rs 600 in villages from Wave 2.",
    "rival": {
     "from": 2,
     "price": 600,
     "areas": [
      "V"
     ],
     "gap": 150
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 600,
      "v": 650
     },
     {
      "id": "B2",
      "area": "V",
      "wave": 1,
      "n": 1500,
      "v": 900
     },
     {
      "id": "B3",
      "area": "T",
      "wave": 1,
      "n": 1200,
      "v": 800
     },
     {
      "id": "B4",
      "area": "V",
      "wave": 2,
      "n": 3500,
      "v": 850
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 800,
      "v": 700
     },
     {
      "id": "B6",
      "area": "V",
      "wave": 3,
      "n": 3000,
      "v": 750
     },
     {
      "id": "B7",
      "area": "C",
      "wave": 2,
      "n": 800,
      "v": 500
     },
     {
      "id": "B8",
      "area": "T",
      "wave": 3,
      "n": 700,
      "v": 600
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      900,
      750,
      750
     ],
     "sold": 8000,
     "rival": 0,
     "tdg": 2900,
     "ns": 1200,
     "profit": -17750,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Village homes value light, but not at any price. Above what they would pay, they waited or went without.",
   "place": "Most lost homes were villages with no lantern on the shelf: the super-stockist chain takes a Wave, and agents can carry only 1,000 a Wave.",
   "objective": "Village reach objective: the price that matters is the village price, and the route that matters is the one that is there in Wave 1."
  }
 },
 {
  "id": "F05",
  "brand": "Jalvanti Purifier",
  "product": "RO water purifier, wall-mounted",
  "unit": "purifier",
  "mrpMin": 8000,
  "mrpMax": 20000,
  "mrpStep": 500,
  "costSteps": [
   {
    "upTo": null,
    "cost": 7500
   }
  ],
  "cap": 800,
  "floorStated": 7500,
  "objective": "Profit",
  "targetText": {
   "A": "profit of at least Rs 20,00,000",
   "B": "profit of at least Rs 45,00,000"
  },
  "target": {
   "A": 2000000,
   "B": 4500000
  },
  "mustServe": [
   "C"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own sales team with home demos",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 900,
    "setup": 300000,
    "capW": 400,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 700,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Appliance chains",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 200,
    "setup": 150000,
    "capW": 300,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and appliance dealers",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Dealer",
      "pct": 15
     },
     {
      "name": "Distributor",
      "pct": 5
     }
    ],
    "logistics": 300,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 500,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": false,
    "reason": "A purifier needs a technician to fit it."
   }
  },
  "markets": {
   "A": {
    "brief": "A rival purifier arrives at Rs 11,000 in Wave 2. Buyers rate it a little lower.",
    "rival": {
     "from": 2,
     "price": 11000,
     "areas": [
      "C",
      "T"
     ],
     "gap": 500
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 300,
      "v": 17000
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 500,
      "v": 14000
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 200,
      "v": 13000
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 600,
      "v": 12500
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 400,
      "v": 12000
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 3,
      "n": 700,
      "v": 11000
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 500,
      "v": 10500
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 400,
      "v": 9000
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      14000,
      11000,
      11000
     ],
     "sold": 2300,
     "rival": 400,
     "tdg": 500,
     "ns": 800,
     "profit": 6232500,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "Town water is hard and salty: Town homes value a purifier highly. No rival yet.",
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 300,
      "v": 15000
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 500,
      "v": 16000
     },
     {
      "id": "B3",
      "area": "C",
      "wave": 2,
      "n": 500,
      "v": 12500
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 600,
      "v": 14000
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 2,
      "n": 300,
      "v": 10000
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 3,
      "n": 600,
      "v": 11000
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 500,
      "v": 12000
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 400,
      "v": 9500
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      15500,
      14000,
      12500
     ],
     "sold": 1800,
     "rival": 0,
     "tdg": 1100,
     "ns": 800,
     "profit": 8070000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Purifier buyers had a ceiling. Above it, they waited or, once the rival arrived, bought the rival.",
   "place": "Homes that would have bought could not reach you. Home demos are capped at 400 a Wave; dealers and chains widen reach but take bigger margins.",
   "objective": "Profit objective: price high for the homes that value clean water most, step down as the rival arrives, and keep only the routes whose net margin pays."
  }
 },
 {
  "id": "F06",
  "brand": "Kirtiq Phone",
  "product": "Budget 5G smartphone",
  "unit": "phone",
  "mrpMin": 7000,
  "mrpMax": 15000,
  "mrpStep": 500,
  "costSteps": [
   {
    "upTo": 20000,
    "cost": 8500
   },
   {
    "upTo": 50000,
    "cost": 7800
   },
   {
    "upTo": null,
    "cost": 7200
   }
  ],
  "cap": 25000,
  "floorStated": 7200,
  "objective": "Market share",
  "targetText": {
   "A": "our units are at least 50% of all units sold (ours plus the rival's)",
   "B": "our units are at least 80% of all units sold (ours plus the rival's)"
  },
  "target": {
   "A": 50,
   "B": 80
  },
  "mustServe": [
   "C",
   "T"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own website",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 150,
    "setup": 200000,
    "capW": 5000,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 8
     }
    ],
    "logistics": 100,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Electronics chains",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 10
     }
    ],
    "logistics": 60,
    "setup": 300000,
    "capW": 3000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and mobile shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Mobile shop",
      "pct": 8
     },
     {
      "name": "Distributor",
      "pct": 4
     }
    ],
    "logistics": 50,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village mobile shop",
      "pct": 8
     },
     {
      "name": "Sub-distributor",
      "pct": 4
     },
     {
      "name": "Super-stockist",
      "pct": 3
     }
    ],
    "logistics": 80,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": false,
    "reason": "Agents do not sell phones."
   }
  },
  "markets": {
   "A": {
    "brief": "A well-known phone sells at Rs 9,999 everywhere. Buyers trust it Rs 500 more than a new name.",
    "rival": {
     "from": 1,
     "price": 9999,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -500
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 15000,
      "v": 11000
     },
     {
      "id": "A2",
      "area": "T",
      "wave": 1,
      "n": 10000,
      "v": 10500
     },
     {
      "id": "A3",
      "area": "C",
      "wave": 2,
      "n": 15000,
      "v": 10500
     },
     {
      "id": "A4",
      "area": "T",
      "wave": 2,
      "n": 15000,
      "v": 10000
     },
     {
      "id": "A5",
      "area": "V",
      "wave": 2,
      "n": 8000,
      "v": 9500
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 3,
      "n": 10000,
      "v": 10000
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 12000,
      "v": 9500
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 10000,
      "v": 9000
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      9000,
      9000,
      9000
     ],
     "sold": 72000,
     "rival": 13000,
     "tdg": 0,
     "ns": 23000,
     "profit": 36410000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "The well-known phone sells at Rs 10,999 and only online and in the City.",
    "rival": {
     "from": 1,
     "price": 10999,
     "areas": [
      "C"
     ],
     "gap": -500
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 12000,
      "v": 11500
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 10000,
      "v": 11000
     },
     {
      "id": "B3",
      "area": "C",
      "wave": 2,
      "n": 12000,
      "v": 11000
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 14000,
      "v": 10500
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 2,
      "n": 8000,
      "v": 10000
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 3,
      "n": 8000,
      "v": 10500
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 10000,
      "v": 10000
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 10000,
      "v": 9500
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      10000,
      10000,
      10000
     ],
     "sold": 65000,
     "rival": 0,
     "tdg": 0,
     "ns": 19000,
     "profit": 89800000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Buyers compared you with the well-known phone at its price, minus the trust it has. Above that line they chose the rival.",
   "place": "Buyers were lost where no route reached them or when capacity ran out. A share objective needs both a sharp price and enough phones on enough shelves.",
   "objective": "Share objective with falling cost: penetrate. A low price wins volume, volume pulls cost down to Rs 7,200, and a printed MRP cannot go up later."
  }
 },
 {
  "id": "F07",
  "brand": "Bhorbela Tea",
  "product": "Premium Assam leaf tea, 250 g",
  "unit": "pack",
  "mrpMin": 100,
  "mrpMax": 300,
  "mrpStep": 10,
  "costSteps": [
   {
    "upTo": null,
    "cost": 95
   }
  ],
  "cap": 30000,
  "floorStated": 95,
  "objective": "Quality premium",
  "targetText": {
   "A": "average shelf price at least Rs 180 with at least 30,000 packs sold",
   "B": "average shelf price at least Rs 180 with at least 30,000 packs sold"
  },
  "target": {
   "A": {
    "avg": 180,
    "min": 30000
   },
   "B": {
    "avg": 180,
    "min": 30000
   }
  },
  "mustServe": [
   "C"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own website",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 40,
    "setup": 20000,
    "capW": 3000,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 35,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 8,
    "setup": 50000,
    "capW": 10000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 6,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 10,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Rural agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 15
     }
    ],
    "logistics": 6,
    "setup": 30000,
    "capW": 5000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "Everyday tea sells at Rs 140. Some City and Town homes pay more for a better cup.",
    "rival": {
     "from": 1,
     "price": 140,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": 60
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 8000,
      "v": 260
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 10000,
      "v": 220
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 5000,
      "v": 200
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 12000,
      "v": 210
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 8000,
      "v": 190
     },
     {
      "id": "A6",
      "area": "V",
      "wave": 2,
      "n": 15000,
      "v": 160
     },
     {
      "id": "A7",
      "area": "C",
      "wave": 3,
      "n": 10000,
      "v": 200
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 20000,
      "v": 150
     }
    ],
    "reference": {
     "routes": [
      "DS"
     ],
     "mrp": [
      200,
      200,
      180
     ],
     "sold": 53000,
     "rival": 0,
     "tdg": 0,
     "ns": 35000,
     "profit": 3104000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "Everyday tea sells at Rs 130. Gift buyers come in the festival wave.",
    "rival": {
     "from": 1,
     "price": 130,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": 60
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 6000,
      "v": 240
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 5000,
      "v": 200
     },
     {
      "id": "B3",
      "area": "C",
      "wave": 2,
      "n": 8000,
      "v": 220
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 6000,
      "v": 190
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 2,
      "n": 15000,
      "v": 150
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 3,
      "n": 14000,
      "v": 250
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 8000,
      "v": 210
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 20000,
      "v": 150
     }
    ],
    "reference": {
     "routes": [
      "DS"
     ],
     "mrp": [
      180,
      180,
      180
     ],
     "sold": 47000,
     "rival": 0,
     "tdg": 0,
     "ns": 35000,
     "profit": 2256000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Your tea was priced above what those homes would pay. Some bought everyday tea instead.",
   "place": "Homes that wanted a better cup could not find it where they shop. A premium needs the right shelves, not every shelf.",
   "objective": "Quality premium objective: keep the average price at Rs 180 or more. Chasing village volume with a low price breaks the objective."
  }
 },
 {
  "id": "F08",
  "brand": "Gehunika Atta",
  "product": "Whole wheat flour, 5 kg",
  "unit": "pack",
  "mrpMin": 200,
  "mrpMax": 300,
  "mrpStep": 5,
  "costSteps": [
   {
    "upTo": 100000,
    "cost": 180
   },
   {
    "upTo": null,
    "cost": 170
   }
  ],
  "cap": 60000,
  "floorStated": 170,
  "objective": "Units",
  "targetText": {
   "A": "at least 1,20,000 packs sold",
   "B": "at least 1,00,000 packs sold"
  },
  "target": {
   "A": 120000,
   "B": 100000
  },
  "mustServe": [
   "C",
   "T",
   "V"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own delivery vans",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 25,
    "setup": 50000,
    "capW": 5000,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Grocery app fee",
      "pct": 10
     }
    ],
    "logistics": 20,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 10
     }
    ],
    "logistics": 5,
    "setup": 60000,
    "capW": 15000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Kirana",
      "pct": 8
     },
     {
      "name": "Distributor",
      "pct": 4
     }
    ],
    "logistics": 8,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village kirana",
      "pct": 8
     },
     {
      "name": "Sub-distributor",
      "pct": 4
     },
     {
      "name": "Super-stockist",
      "pct": 2
     }
    ],
    "logistics": 14,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Rural agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 8
     }
    ],
    "logistics": 10,
    "setup": 40000,
    "capW": 8000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "Two old brands sell at Rs 245. Homes switch for a small saving.",
    "rival": {
     "from": 1,
     "price": 245,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -5
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 20000,
      "v": 260
     },
     {
      "id": "A2",
      "area": "T",
      "wave": 1,
      "n": 20000,
      "v": 255
     },
     {
      "id": "A3",
      "area": "V",
      "wave": 1,
      "n": 15000,
      "v": 250
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 20000,
      "v": 255
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 25000,
      "v": 250
     },
     {
      "id": "A6",
      "area": "V",
      "wave": 2,
      "n": 25000,
      "v": 245
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 20000,
      "v": 250
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 30000,
      "v": 245
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MT",
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      240,
      240,
      240
     ],
     "sold": 158000,
     "rival": 17000,
     "tdg": 0,
     "ns": 17000,
     "profit": 3993176,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "The old brands sell at Rs 240 in the City and Town. Villages buy loose flour from the chakki.",
    "rival": {
     "from": 1,
     "price": 240,
     "areas": [
      "C",
      "T"
     ],
     "gap": -5
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 25000,
      "v": 255
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 20000,
      "v": 250
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 1,
      "n": 20000,
      "v": 240
     },
     {
      "id": "B4",
      "area": "C",
      "wave": 2,
      "n": 20000,
      "v": 250
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 20000,
      "v": 245
     },
     {
      "id": "B6",
      "area": "V",
      "wave": 2,
      "n": 30000,
      "v": 240
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 15000,
      "v": 245
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 30000,
      "v": 235
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MT",
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      225,
      225,
      225
     ],
     "sold": 158000,
     "rival": 0,
     "tdg": 0,
     "ns": 22000,
     "profit": 1927007,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Homes switch flour brands for a few rupees. Above the old brands' price, most stayed with them.",
   "place": "Homes found no Gehunika atta. Flour is bought every week from the nearest kirana: units come from reach.",
   "objective": "Units objective with thin margins: price at or just under the going rate and cover City, Town and villages; check every route still nets above cost."
  }
 },
 {
  "id": "F09",
  "brand": "Boondra Drip Kit",
  "product": "Drip irrigation kit for one acre",
  "unit": "kit",
  "mrpMin": 8000,
  "mrpMax": 20000,
  "mrpStep": 500,
  "costSteps": [
   {
    "upTo": null,
    "cost": 9000
   }
  ],
  "cap": 600,
  "floorStated": 9000,
  "objective": "Cash recovery",
  "targetText": {
   "A": "cash received by the end of Wave 3 is at least 100% of spend",
   "B": "cash received by the end of Wave 3 is at least 105% of spend"
  },
  "target": {
   "A": 100,
   "B": 105
  },
  "mustServe": [
   "V"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own agronomists on farm visits",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 1500,
    "setup": 200000,
    "capW": 200,
    "pays": 0
   },
   "MP": {
    "available": false,
    "reason": "Farmers buy after a field demo, not as a parcel."
   },
   "MT": {
    "available": false,
    "reason": "Chain stores do not sell irrigation kits."
   },
   "DS": {
    "available": true,
    "name": "Distributor and agri-input dealers",
    "reach": [
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agri dealer",
      "pct": 10
     },
     {
      "name": "Distributor",
      "pct": 5
     }
    ],
    "logistics": 300,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "RS": {
    "available": true,
    "name": "C&F chain to village dealers",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village dealer",
      "pct": 10
     },
     {
      "name": "Sub-distributor",
      "pct": 5
     },
     {
      "name": "C&F agent",
      "pct": 3
     }
    ],
    "logistics": 500,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "RA": {
    "available": true,
    "name": "Farmer-agents (krishi sahayak)",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Farmer-agent",
      "pct": 10
     }
    ],
    "logistics": 400,
    "setup": 80000,
    "capW": 150,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "Dealers sell on credit to farmers and pay you after the harvest (one Wave late).",
    "groups": [
     {
      "id": "A1",
      "area": "T",
      "wave": 1,
      "n": 150,
      "v": 15000
     },
     {
      "id": "A2",
      "area": "V",
      "wave": 1,
      "n": 300,
      "v": 14000
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 2,
      "n": 200,
      "v": 13000
     },
     {
      "id": "A4",
      "area": "V",
      "wave": 2,
      "n": 400,
      "v": 13000
     },
     {
      "id": "A5",
      "area": "V",
      "wave": 3,
      "n": 400,
      "v": 12000
     },
     {
      "id": "A6",
      "area": "T",
      "wave": 3,
      "n": 150,
      "v": 12000
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      14000,
      12500,
      11000
     ],
     "sold": 1600,
     "rival": 0,
     "tdg": 0,
     "ns": 0,
     "profit": 2146255,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "A subsidy scheme pays farmers in Wave 2, so village values rise that Wave. Dealers still pay late.",
    "groups": [
     {
      "id": "B1",
      "area": "T",
      "wave": 1,
      "n": 200,
      "v": 13000
     },
     {
      "id": "B2",
      "area": "V",
      "wave": 1,
      "n": 250,
      "v": 12500
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 2,
      "n": 500,
      "v": 15000
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 200,
      "v": 13500
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 3,
      "n": 300,
      "v": 12000
     },
     {
      "id": "B6",
      "area": "T",
      "wave": 3,
      "n": 150,
      "v": 11500
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "DS",
      "RA"
     ],
     "mrp": [
      12500,
      12500,
      11000
     ],
     "sold": 1450,
     "rival": 0,
     "tdg": 0,
     "ns": 150,
     "profit": 1676900,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Farmers had a ceiling. Above it, they waited for the next season or went without.",
   "place": "Farmers could not find a kit near them. Only some routes reach villages, and agents and agronomists are few.",
   "objective": "Cash recovery objective: dealers who pay after the harvest leave you short of cash. Routes that pay now (your agronomists, farmer-agents) recover spend faster."
  }
 },
 {
  "id": "F10",
  "brand": "Hawaali Fan",
  "product": "Energy-saving (BLDC) ceiling fan",
  "unit": "fan",
  "mrpMin": 1800,
  "mrpMax": 6000,
  "mrpStep": 100,
  "costSteps": [
   {
    "upTo": null,
    "cost": 2200
   }
  ],
  "cap": 3000,
  "floorStated": 2200,
  "objective": "Quality premium",
  "targetText": {
   "A": "average shelf price at least Rs 3,800 with at least 4,000 fans sold",
   "B": "average shelf price at least Rs 3,800 with at least 4,000 fans sold"
  },
  "target": {
   "A": {
    "avg": 3800,
    "min": 4000
   },
   "B": {
    "avg": 3800,
    "min": 4000
   }
  },
  "mustServe": [
   "C",
   "T"
  ],
  "routes": {
   "DR": {
    "available": true,
    "name": "Own website",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [],
    "logistics": 150,
    "setup": 50000,
    "capW": 800,
    "pays": 0
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 120,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Electronics chains",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 60,
    "setup": 80000,
    "capW": 1000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and electrical shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Electrical shop",
      "pct": 15
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 50,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 80,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": false,
    "reason": "A ceiling fan needs an electrician to fit it."
   }
  },
  "markets": {
   "A": {
    "brief": "Ordinary fans sell at Rs 2,200. Some homes pay more to cut their power bill.",
    "rival": {
     "from": 1,
     "price": 2200,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": 1700
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 1500,
      "v": 5000
     },
     {
      "id": "A2",
      "area": "C",
      "wave": 1,
      "n": 1500,
      "v": 4200
     },
     {
      "id": "A3",
      "area": "T",
      "wave": 1,
      "n": 1000,
      "v": 4000
     },
     {
      "id": "A4",
      "area": "C",
      "wave": 2,
      "n": 2000,
      "v": 3900
     },
     {
      "id": "A5",
      "area": "T",
      "wave": 2,
      "n": 1500,
      "v": 3800
     },
     {
      "id": "A6",
      "area": "V",
      "wave": 2,
      "n": 1500,
      "v": 3000
     },
     {
      "id": "A7",
      "area": "C",
      "wave": 3,
      "n": 1500,
      "v": 3600
     },
     {
      "id": "A8",
      "area": "T",
      "wave": 3,
      "n": 1500,
      "v": 3500
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      3900,
      3900,
      3900
     ],
     "sold": 5000,
     "rival": 1000,
     "tdg": 4500,
     "ns": 2500,
     "profit": 5813000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "Power tariffs rise in Wave 2, so savings matter more from then on.",
    "rival": {
     "from": 1,
     "price": 2200,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": 1800
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 1200,
      "v": 4500
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 800,
      "v": 4000
     },
     {
      "id": "B3",
      "area": "C",
      "wave": 2,
      "n": 2000,
      "v": 4800
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 1500,
      "v": 4300
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 2,
      "n": 1500,
      "v": 3200
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 3,
      "n": 1500,
      "v": 4000
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 1500,
      "v": 3900
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 1000,
      "v": 3000
     }
    ],
    "reference": {
     "routes": [
      "DR",
      "MP"
     ],
     "mrp": [
      3900,
      3900,
      3900
     ],
     "sold": 8000,
     "rival": 500,
     "tdg": 0,
     "ns": 3000,
     "profit": 9103250,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Homes compared the saving with an ordinary fan's price. Above what the saving was worth to them, they bought an ordinary fan or waited.",
   "place": "Homes that wanted the fan found none: website and chains are capped, and no route was switched on for some areas.",
   "objective": "Quality premium objective: hold the price near Rs 3,800 to 3,900 and sell enough fans through routes that keep the premium."
  }
 },
 {
  "id": "F11",
  "brand": "Lachko Noodles",
  "product": "Instant noodles, 70 g pack",
  "unit": "pack",
  "mrpMin": 8,
  "mrpMax": 20,
  "mrpStep": 1,
  "costSteps": [
   {
    "upTo": 500000,
    "cost": 7
   },
   {
    "upTo": null,
    "cost": 6.2
   }
  ],
  "cap": 400000,
  "floorStated": 6.2,
  "objective": "Profit",
  "targetText": {
   "A": "profit of at least Rs 10,00,000",
   "B": "profit of at least Rs 15,00,000"
  },
  "target": {
   "A": 1000000,
   "B": 1500000
  },
  "mustServe": [
   "C",
   "T"
  ],
  "routes": {
   "DR": {
    "available": false,
    "reason": "A Rs 14 pack is too small to deliver from the factory."
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Grocery app fee",
      "pct": 12
     }
    ],
    "logistics": 1.5,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 0.2,
    "setup": 40000,
    "capW": 60000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 0.3,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 0.6,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Rural agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 15
     }
    ],
    "logistics": 0.3,
    "setup": 30000,
    "capW": 40000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "The leading noodles sell at Rs 14. Children like trying a new taste.",
    "rival": {
     "from": 1,
     "price": 14,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -1
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 150000,
      "v": 16
     },
     {
      "id": "A2",
      "area": "T",
      "wave": 1,
      "n": 100000,
      "v": 15
     },
     {
      "id": "A3",
      "area": "C",
      "wave": 2,
      "n": 150000,
      "v": 14
     },
     {
      "id": "A4",
      "area": "T",
      "wave": 2,
      "n": 150000,
      "v": 14
     },
     {
      "id": "A5",
      "area": "V",
      "wave": 2,
      "n": 150000,
      "v": 13
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 3,
      "n": 100000,
      "v": 13
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 150000,
      "v": 13
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 200000,
      "v": 12
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      12,
      12,
      12
     ],
     "sold": 1050000,
     "rival": 50000,
     "tdg": 0,
     "ns": 100000,
     "profit": 2934100,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "The leader sells at Rs 15 and is short of stock in the Town and villages.",
    "rival": {
     "from": 1,
     "price": 15,
     "areas": [
      "C"
     ],
     "gap": -1
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 120000,
      "v": 17
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 120000,
      "v": 15
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 1,
      "n": 100000,
      "v": 14
     },
     {
      "id": "B4",
      "area": "C",
      "wave": 2,
      "n": 120000,
      "v": 15
     },
     {
      "id": "B5",
      "area": "T",
      "wave": 2,
      "n": 150000,
      "v": 14
     },
     {
      "id": "B6",
      "area": "V",
      "wave": 2,
      "n": 150000,
      "v": 13
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 120000,
      "v": 13
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 150000,
      "v": 12
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RS",
      "RA"
     ],
     "mrp": [
      14,
      14,
      12
     ],
     "sold": 950000,
     "rival": 0,
     "tdg": 0,
     "ns": 80000,
     "profit": 3447000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Children try a new taste, but parents compare with the leader's price. Above it, they bought the leader.",
   "place": "Homes that would have tried Lachko found none. Noodles are an impulse buy: they must be on the shelf.",
   "objective": "Profit objective in a cheap pack: small changes in MRP move a lot of packs. Count the net per pack on each route, not just the volume."
  }
 },
 {
  "id": "F12",
  "brand": "Machhrox Repellent",
  "product": "Mosquito repellent refill, 45 ml",
  "unit": "refill",
  "mrpMin": 40,
  "mrpMax": 120,
  "mrpStep": 5,
  "costSteps": [
   {
    "upTo": null,
    "cost": 38
   }
  ],
  "cap": 100000,
  "floorStated": 38,
  "objective": "Return on spend",
  "targetText": {
   "A": "profit is at least 15% of spend (making cost plus route setup)",
   "B": "profit is at least 30% of spend (making cost plus route setup)"
  },
  "target": {
   "A": 15,
   "B": 30
  },
  "mustServe": [
   "T",
   "V"
  ],
  "routes": {
   "DR": {
    "available": false,
    "reason": "A refill is too small to deliver from the factory."
   },
   "MP": {
    "available": true,
    "name": "Online marketplace",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Marketplace fee",
      "pct": 15
     }
    ],
    "logistics": 25,
    "setup": 0,
    "capW": null,
    "pays": 1
   },
   "MT": {
    "available": true,
    "name": "Modern trade",
    "reach": [
     "C"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Chain store",
      "pct": 18
     }
    ],
    "logistics": 2,
    "setup": 30000,
    "capW": 20000,
    "pays": 1
   },
   "DS": {
    "available": true,
    "name": "Distributor and shops",
    "reach": [
     "C",
     "T"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Retailer",
      "pct": 12
     },
     {
      "name": "Distributor",
      "pct": 6
     }
    ],
    "logistics": 3,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RS": {
    "available": true,
    "name": "Super-stockist chain",
    "reach": [
     "T",
     "V"
    ],
    "villageLead": 1,
    "margins": [
     {
      "name": "Village retailer",
      "pct": 12
     },
     {
      "name": "Sub-distributor",
      "pct": 6
     },
     {
      "name": "Super-stockist",
      "pct": 4
     }
    ],
    "logistics": 5,
    "setup": 0,
    "capW": null,
    "pays": 0
   },
   "RA": {
    "available": true,
    "name": "Rural agents",
    "reach": [
     "V"
    ],
    "villageLead": 0,
    "margins": [
     {
      "name": "Agent",
      "pct": 15
     }
    ],
    "logistics": 3,
    "setup": 25000,
    "capW": 10000,
    "pays": 0
   }
  },
  "markets": {
   "A": {
    "brief": "The leading refill sells at Rs 75. The monsoon (Wave 2) brings the most buyers.",
    "rival": {
     "from": 1,
     "price": 75,
     "areas": [
      "C",
      "T",
      "V"
     ],
     "gap": -5
    },
    "groups": [
     {
      "id": "A1",
      "area": "C",
      "wave": 1,
      "n": 30000,
      "v": 85
     },
     {
      "id": "A2",
      "area": "T",
      "wave": 1,
      "n": 20000,
      "v": 80
     },
     {
      "id": "A3",
      "area": "C",
      "wave": 2,
      "n": 40000,
      "v": 75
     },
     {
      "id": "A4",
      "area": "T",
      "wave": 2,
      "n": 50000,
      "v": 72
     },
     {
      "id": "A5",
      "area": "V",
      "wave": 2,
      "n": 60000,
      "v": 70
     },
     {
      "id": "A6",
      "area": "C",
      "wave": 3,
      "n": 20000,
      "v": 65
     },
     {
      "id": "A7",
      "area": "T",
      "wave": 3,
      "n": 30000,
      "v": 65
     },
     {
      "id": "A8",
      "area": "V",
      "wave": 3,
      "n": 40000,
      "v": 60
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RA"
     ],
     "mrp": [
      70,
      70,
      60
     ],
     "sold": 210000,
     "rival": 50000,
     "tdg": 0,
     "ns": 80000,
     "profit": 3095000,
     "objective": "Met"
    }
   },
   "B": {
    "brief": "No big brand in the Town and villages. Cheap unbranded coils appear in Wave 3 if refills stay dear.",
    "rival": {
     "from": 1,
     "price": 80,
     "areas": [
      "C"
     ],
     "gap": -5
    },
    "copies": {
     "threshold": 80,
     "cut": 15
    },
    "groups": [
     {
      "id": "B1",
      "area": "C",
      "wave": 1,
      "n": 30000,
      "v": 90
     },
     {
      "id": "B2",
      "area": "T",
      "wave": 1,
      "n": 25000,
      "v": 85
     },
     {
      "id": "B3",
      "area": "V",
      "wave": 1,
      "n": 20000,
      "v": 80
     },
     {
      "id": "B4",
      "area": "T",
      "wave": 2,
      "n": 50000,
      "v": 80
     },
     {
      "id": "B5",
      "area": "V",
      "wave": 2,
      "n": 60000,
      "v": 78
     },
     {
      "id": "B6",
      "area": "C",
      "wave": 2,
      "n": 30000,
      "v": 80
     },
     {
      "id": "B7",
      "area": "T",
      "wave": 3,
      "n": 30000,
      "v": 70
     },
     {
      "id": "B8",
      "area": "V",
      "wave": 3,
      "n": 40000,
      "v": 65
     }
    ],
    "reference": {
     "routes": [
      "DS",
      "RA"
     ],
     "mrp": [
      70,
      70,
      70
     ],
     "sold": 185000,
     "rival": 0,
     "tdg": 40000,
     "ns": 60000,
     "profit": 3160000,
     "objective": "Met"
    }
   }
  },
  "lesson": {
   "price": "Refill buyers compared you with the leader. Above that, they bought the leader or (in Market B) cheap coils.",
   "place": "Homes found no refill in the monsoon Wave. Seasonal demand punishes routes that arrive late.",
   "objective": "Return objective: margins per refill are small, so every route's logistics and setup must pay back. Be on the shelf for the monsoon."
  }
 }
];
  G.RL_BANK = { files: FILES };
  if (typeof module !== 'undefined') module.exports = G.RL_BANK;
})(typeof window !== 'undefined' ? window : globalThis);
