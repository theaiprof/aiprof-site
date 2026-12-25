/* SIM-018 Kaun Lega? Solo mode "Shadow": content bank (S14 14.6). Public by design: solo content is practice,
   not a secret. Twelve journeys, each a purchase in time order. Stage keys PR, IS, EA, PD, PP; factor keys Cu, So, Pe, Ps.
   Option keys are positions in the unshuffled lists. All people are invented. */
(function (G) {
  'use strict';
  G.SHADOW_BANK = [
   {
    "id": "J1",
    "title": "Dadi's first smartphone",
    "city": "Ranchi",
    "buyer": "Kamla Devi, 71, and her grandson Aditya, 20, who buys for her",
    "product": "a smartphone",
    "who": "Kamla Devi",
    "says": "Aditya says: \"I want the best phone for Dadi.\"",
    "moments": [
     {
      "text": "Dadi's keypad phone cannot show the photos her granddaughter sends from Canada. \"I want to see the baby on video,\" she tells Aditya.",
      "stage": "PR",
      "factor": "So",
      "why": "a gap opens, driven by the wish to stay close to family."
     },
     {
      "text": "Aditya asks two cousins what they bought their grandparents and makes a list of three phones.",
      "stage": "IS",
      "factor": "So",
      "why": "asking relatives is information search through a reference group."
     },
     {
      "text": "He compares screen size, speaker loudness and a simple home screen, and drops camera quality, which he cares about for himself.",
      "stage": "EA",
      "factor": "Pe",
      "why": "the user's age changes the criteria."
     },
     {
      "text": "He buys the big-screen phone. Dadi's sister, who already has one, had told him: \"Buy the one with big letters.\"",
      "stage": "PD",
      "factor": "So",
      "why": "an experienced relative settled the choice."
     },
     {
      "text": "Two weeks later Dadi keeps pressing the wrong icons and asks if her old phone was better. Aditya wonders if he chose wrong.",
      "stage": "PP",
      "factor": "Ps",
      "why": "post-purchase doubt is a perception problem."
     },
     {
      "text": "He pins one big video-call button on the screen. Dadi now calls Canada every Sunday without help.",
      "stage": "PP",
      "factor": "Ps",
      "why": "she learns by use, and her attitude to the phone changes."
     }
    ],
    "forecast": {
     "setup": "At the shop the salesman pushes a costlier model with three cameras. What does Aditya buy?",
     "options": [
      "the three-camera model",
      "the mid-price phone with the biggest screen and loudest speaker",
      "nothing today; he will order online later"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the best camera and the most features",
      "simple use: big letters, a loud speaker, easy video calls",
      "the lowest price in the shop"
     ],
     "key": 1,
     "why": "\"Best\" for Dadi turned out to mean simple; he dropped the camera he cares about himself."
    },
    "same": {
     "need": "Dadi wants simple, big, stay in touch",
     "options": [
      "a 72-year-old retired professor who wants the best camera to photograph birds",
      "a 45-year-old vegetable seller in a village who wants big buttons and one-touch video calls to his son in Surat",
      "a 19-year-old who wants a gaming phone",
      "a 30-year-old who wants a second phone only for office calls"
     ],
     "key": 1,
     "why": "the vegetable seller wants what Dadi wants; the professor only shares her age."
    }
   },
   {
    "id": "J2",
    "title": "Sunscreen for a Jaipur summer",
    "city": "Jaipur",
    "buyer": "Ishita, 19, B.Com student",
    "product": "sunscreen",
    "who": "Ishita",
    "says": "Ishita says: \"Any sunscreen with high SPF.\"",
    "moments": [
     {
      "text": "After an outdoor college fest, Ishita sees tan lines in every photo her friends post.",
      "stage": "PR",
      "factor": "Ps",
      "why": "how she sees herself creates the need."
     },
     {
      "text": "She watches three skincare creators and reads comments asking \"Is it sticky?\"",
      "stage": "IS",
      "factor": "So",
      "why": "creators and commenters act as a reference group."
     },
     {
      "text": "She shortlists a non-sticky gel and a cheaper, greasy cream. Her pocket money is Rs 1,500 a month.",
      "stage": "EA",
      "factor": "Pe",
      "why": "her economic situation shapes the comparison."
     },
     {
      "text": "She buys the small pack of gel: the benefit she wants at a size her budget allows.",
      "stage": "PD",
      "factor": "Pe",
      "why": "money decides the pack, not the brand."
     },
     {
      "text": "A week later she forgets to reapply and wonders whether sunscreen even works.",
      "stage": "PP",
      "factor": "Ps",
      "why": "a belief forms after use."
     },
     {
      "text": "Her roommate reminds her to reapply at lunch; she sees the difference and posts a review on her story.",
      "stage": "PP",
      "factor": "So",
      "why": "a friend shapes her experience, and she now influences others."
     }
    ],
    "forecast": {
     "setup": "Which does she buy?",
     "options": [
      "the cheaper greasy cream",
      "a smaller pack of the non-sticky gel",
      "nothing; she uses her mother's cream"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the highest SPF on the shelf",
      "the brand her mother uses",
      "a gel that is not sticky, in a pack her pocket money allows"
     ],
     "key": 2,
     "why": "She never compared SPF; stickiness and her budget decided it."
    },
    "same": {
     "need": "non-sticky, invisible daily protection",
     "options": [
      "a 19-year-old who buys whatever is cheapest at the chemist",
      "a 34-year-old field sales officer who rides all day and wants a sunscreen that does not show or feel greasy",
      "a 60-year-old whose dermatologist prescribed a medical cream",
      "a 19-year-old who wants a tinted glow product for parties"
     ],
     "key": 1,
     "why": "same need, different person."
    }
   },
   {
    "id": "J3",
    "title": "CA Foundation coaching",
    "city": "Raipur",
    "buyer": "Harsh, 18, Class 12 Commerce",
    "product": "coaching",
    "who": "Harsh",
    "says": "Harsh says: \"I want the institute with the best results.\"",
    "moments": [
     {
      "text": "At a family dinner his uncle, a CA, says: \"Start CA now. Do not waste a year.\"",
      "stage": "PR",
      "factor": "So",
      "why": "family starts the need."
     },
     {
      "text": "He attends four free demo classes and asks seniors on Instagram about results.",
      "stage": "IS",
      "factor": "So",
      "why": "demos and seniors are his sources."
     },
     {
      "text": "He compares faculty, batch size, distance and fees; his father's salary is fixed.",
      "stage": "EA",
      "factor": "Pe",
      "why": "family income limits the options."
     },
     {
      "text": "He joins the smaller institute; his mother is relieved he will not travel late at night.",
      "stage": "PD",
      "factor": "So",
      "why": "the family's comfort tips the decision."
     },
     {
      "text": "In month two a friend at the famous institute shows off its test series, and Harsh doubts his choice.",
      "stage": "PP",
      "factor": "Ps",
      "why": "post-purchase dissonance."
     },
     {
      "text": "His first mock test result is good; the doubt fades.",
      "stage": "PP",
      "factor": "Ps",
      "why": "experience reshapes his attitude."
     }
    ],
    "forecast": {
     "setup": "Which does he choose?",
     "options": [
      "the famous institute 15 km away with batches of 300",
      "a smaller institute 3 km away with batches of 40 and the teacher he liked in the demo",
      "recorded online lectures only"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "a small batch near home with a teacher he liked",
      "the most toppers on the poster",
      "the lowest fee"
     ],
     "key": 0,
     "why": "He chose the smaller institute; nearness, batch size and his mother's comfort decided."
    },
    "same": {
     "need": "personal attention close to home",
     "options": [
      "an 18-year-old commerce student who wants the most famous name on her CV",
      "a 24-year-old working woman preparing for bank exams who wants a small evening batch near her office",
      "an 18-year-old who wants the cheapest recorded course",
      "a 30-year-old who wants a two-day crash course"
     ],
     "key": 1,
     "why": "small batches and nearness are the need."
    }
   },
   {
    "id": "J4",
    "title": "Tiffin in a PG",
    "city": "North Campus, Delhi",
    "buyer": "Sameer, 20, from Gorakhpur",
    "product": "monthly tiffin service",
    "who": "Sameer",
    "says": "Sameer says: \"Price matters most. I am a student.\"",
    "moments": [
     {
      "text": "The PG food is oily, and Sameer has had stomach trouble twice this month.",
      "stage": "PR",
      "factor": "Pe",
      "why": "his living situation creates the need."
     },
     {
      "text": "Three flatmates already use tiffin services; he asks which one.",
      "stage": "IS",
      "factor": "So",
      "why": "peers are the first source."
     },
     {
      "text": "He compares a home-style tiffin at Rs 3,200 a month with a Rs 2,600 one that has more variety but often comes late.",
      "stage": "EA",
      "factor": "Pe",
      "why": "money against comfort."
     },
     {
      "text": "He takes the home-style tiffin: \"The dal tastes like home.\"",
      "stage": "PD",
      "factor": "Cu",
      "why": "regional food habits decide."
     },
     {
      "text": "After a month the menu repeats every week and he is bored.",
      "stage": "PP",
      "factor": "Ps",
      "why": "satisfaction drops as expectations shift."
     },
     {
      "text": "He starts asking flatmates about other services again.",
      "stage": "IS",
      "factor": "So",
      "why": "post-purchase dissatisfaction loops back to search."
     }
    ],
    "forecast": {
     "setup": "Which does he take?",
     "options": [
      "the cheaper one with variety",
      "the home-style one",
      "neither; he will cook"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the lowest monthly price",
      "the widest menu",
      "food that tastes like home"
     ],
     "key": 2,
     "why": "He paid Rs 600 more for dal that tastes like home."
    },
    "same": {
     "need": "homely, healthy food over variety",
     "options": [
      "a 20-year-old who wants the cheapest meal possible",
      "a 45-year-old bank officer posted to Delhi without his family who wants simple home-style food",
      "a 22-year-old gym-goer who wants high-protein meals",
      "a 20-year-old who orders from a different restaurant every night"
     ],
     "key": 1,
     "why": "the bank officer wants home food too."
    }
   },
   {
    "id": "J5",
    "title": "The Dhanteras pressure cooker",
    "city": "Lucknow",
    "buyer": "Rekha, 48, homemaker",
    "product": "pressure cooker",
    "who": "Rekha",
    "says": "Rekha says: \"I will see what is new this year.\"",
    "moments": [
     {
      "text": "Her son's wife has moved in, and the old 3-litre cooker is too small for six people.",
      "stage": "PR",
      "factor": "Pe",
      "why": "a change in family life stage."
     },
     {
      "text": "She decides to buy on Dhanteras, when buying metal for the home is considered lucky.",
      "stage": "PD",
      "factor": "Cu",
      "why": "culture sets the timing of the decision."
     },
     {
      "text": "At the shop she asks only for her usual brand in 5 litres and looks at nothing else.",
      "stage": "EA",
      "factor": "Ps",
      "why": "years of good experience shrink evaluation to one brand."
     },
     {
      "text": "She buys her usual brand: \"Why take a risk with something that sits on the gas every day?\"",
      "stage": "PD",
      "factor": "Ps",
      "why": "perceived risk outweighs the offer."
     },
     {
      "text": "The new cooker makes dal for six in one go; she tells her sister-in-law, who needs one too.",
      "stage": "PP",
      "factor": "So",
      "why": "satisfied buyers spread the word."
     },
     {
      "text": "Her daughter-in-law says the next one should work on induction. Rekha says, \"We'll see.\"",
      "stage": "PR",
      "factor": "So",
      "why": "a new need is planted by a family member."
     }
    ],
    "forecast": {
     "setup": "The shopkeeper offers a new brand with a free extra lid at the same price. What does she do?",
     "options": [
      "takes the new brand for the free lid",
      "buys her usual brand",
      "leaves to compare online"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "a new brand with a free gift",
      "the brand she has trusted for years",
      "the cheapest 5-litre cooker"
     ],
     "key": 1,
     "why": "She looked at nothing new; years of good experience and fear of risk decided."
    },
    "same": {
     "need": "trusted, no-risk choice for daily use",
     "options": [
      "a 48-year-old homemaker who buys whatever has the biggest discount",
      "a 30-year-old shopkeeper who buys the same cooking oil his father bought because \"it never fails\"",
      "a newly married 26-year-old who wants a stylish cookware set",
      "a hostel cook who buys the cheapest in bulk"
     ],
     "key": 1,
     "why": "loyalty to the safe known choice is the need."
    }
   },
   {
    "id": "J6",
    "title": "First laptop",
    "city": "Patna",
    "buyer": "Priya, 19, B.Com student; her father pays",
    "product": "laptop",
    "who": "Priya",
    "says": "Priya says: \"Battery life matters most.\"",
    "moments": [
     {
      "text": "Online assignments start and Priya has been typing them on her phone.",
      "stage": "PR",
      "factor": "Pe",
      "why": "a new stage of student life."
     },
     {
      "text": "She asks her cousin, a computer teacher, and reads a comparison website.",
      "stage": "IS",
      "factor": "So",
      "why": "a knowledgeable relative."
     },
     {
      "text": "She lists: long battery for power cuts, light to carry, enough for Excel; budget Rs 40,000.",
      "stage": "EA",
      "factor": "Pe",
      "why": "lifestyle and money set the criteria."
     },
     {
      "text": "They buy the heavier, faster laptop.",
      "stage": "PD",
      "factor": "So",
      "why": "the attitude of others changes the decision between intention and purchase."
     },
     {
      "text": "It weighs 2.4 kg and the battery lasts 3 hours; in power cuts she cannot finish work.",
      "stage": "PP",
      "factor": "Ps",
      "why": "performance falls below what she needed, and she is dissatisfied."
     },
     {
      "text": "She tells juniors: \"Buy for battery, not for power.\"",
      "stage": "PP",
      "factor": "So",
      "why": "she becomes a reference for others."
     }
    ],
    "forecast": {
     "setup": "Her father's colleague tells him \"Buy the gaming laptop, it is powerful.\" What happens?",
     "options": [
      "they buy the light laptop with the long battery",
      "her father, who pays, follows the colleague and they buy the heavier, faster laptop",
      "they wait a year"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "her father's colleague's advice to buy power",
      "the longest battery life",
      "the lowest price"
     ],
     "key": 0,
     "why": "She said battery, but the person who paid listened to someone else."
    },
    "same": {
     "need": "portable, long battery for basic work",
     "options": [
      "a 19-year-old engineering student who wants a powerful laptop for coding and games",
      "a 42-year-old insurance agent who needs a light laptop that lasts all day on client visits",
      "a 19-year-old who wants a big screen for films",
      "a design studio buying high-end machines"
     ],
     "key": 1,
     "why": "the agent needs what Priya needed."
    }
   },
   {
    "id": "J7",
    "title": "Switching the data plan",
    "city": "Guwahati",
    "buyer": "Bikash, 22, final-year student who freelances",
    "product": "mobile network",
    "who": "Bikash",
    "says": "Bikash says: \"I need the cheapest data.\"",
    "moments": [
     {
      "text": "Video calls with his client keep dropping in his rented room.",
      "stage": "PR",
      "factor": "Pe",
      "why": "his occupation makes the problem costly."
     },
     {
      "text": "He asks neighbours which network works in the building and runs speed tests.",
      "stage": "IS",
      "factor": "So",
      "why": "neighbours as a reference group."
     },
     {
      "text": "He compares speed in his room, price per GB and the hassle of porting.",
      "stage": "EA",
      "factor": "Pe",
      "why": "money and effort."
     },
     {
      "text": "He ports his number; a friend at the shop helps with the forms.",
      "stage": "PD",
      "factor": "So",
      "why": "a friend lowers the effort."
     },
     {
      "text": "Speed at home is good, but there is no signal in the college library.",
      "stage": "PP",
      "factor": "Ps",
      "why": "partial disappointment."
     },
     {
      "text": "He keeps the new SIM and adds a cheap second SIM for college, and now tells friends to test a network everywhere they use it.",
      "stage": "PP",
      "factor": "Ps",
      "why": "he learns from experience."
     }
    ],
    "forecast": {
     "setup": "What does he do?",
     "options": [
      "stays and complains",
      "ports his number to the network his neighbours use",
      "buys a broadband line"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the lowest price per GB",
      "a free SIM from a friend",
      "a signal that holds where he works"
     ],
     "key": 2,
     "why": "He ported for a signal that works in his room, not for price."
    },
    "same": {
     "need": "reliable speed for work at home",
     "options": [
      "a 22-year-old who wants the cheapest unlimited plan for reels",
      "a 38-year-old tutor who teaches online every evening and needs calls that do not drop",
      "a 60-year-old who only makes voice calls",
      "a 22-year-old who wants a plan bundled with a streaming service"
     ],
     "key": 1,
     "why": "the tutor shares the work need."
    }
   },
   {
    "id": "J8",
    "title": "Gold earrings for a sister's wedding",
    "city": "Coimbatore",
    "buyer": "Lakshmi, 26, IT employee",
    "product": "gold earrings",
    "who": "Lakshmi",
    "says": "Lakshmi says: \"Gold is gold. Weight is what counts.\"",
    "moments": [
     {
      "text": "Her younger sister's wedding is fixed for February; gold for the bride is expected in the family.",
      "stage": "PR",
      "factor": "Cu",
      "why": "custom creates the need."
     },
     {
      "text": "She asks her mother and aunts which jeweller the family trusts and checks the day's gold rate.",
      "stage": "IS",
      "factor": "So",
      "why": "family as the source."
     },
     {
      "text": "She compares hallmarked purity, making charges and the design her sister likes.",
      "stage": "EA",
      "factor": "Ps",
      "why": "her belief in the hallmark guides the comparison."
     },
     {
      "text": "She buys a lighter pair in the same design.",
      "stage": "PD",
      "factor": "Pe",
      "why": "an unexpected situation and her budget change the purchase."
     },
     {
      "text": "At the wedding an aunt says the earrings look small. Lakshmi feels a pang.",
      "stage": "PP",
      "factor": "So",
      "why": "others' opinions after purchase."
     },
     {
      "text": "Her sister wears them every day and sends a photo; Lakshmi is glad she chose design over weight.",
      "stage": "PP",
      "factor": "Ps",
      "why": "satisfaction confirmed."
     }
    ],
    "forecast": {
     "setup": "On the planned day the gold price jumps 4% overnight. What does she do?",
     "options": [
      "buys a lighter pair in the same design",
      "cancels the gift",
      "waits months for the price to fall"
     ],
     "key": 0
    },
    "said": {
     "options": [
      "the heaviest pair she could afford",
      "the design her sister likes, from the jeweller the family trusts",
      "the lowest making charge"
     ],
     "key": 1,
     "why": "When the price jumped she kept the design and gave up weight."
    },
    "same": {
     "need": "a meaningful, trusted gift for a family occasion",
     "options": [
      "a 26-year-old who buys a gold coin every month as an investment",
      "a 55-year-old father buying a silver lamp for his son's housewarming from the family's trusted shop",
      "a 26-year-old who buys trendy fashion jewellery online",
      "a jewellery wholesaler"
     ],
     "key": 1,
     "why": "same occasion-driven, trust-driven need."
    }
   },
   {
    "id": "J9",
    "title": "Running shoes for a beginner",
    "city": "Pune",
    "buyer": "Rohan, 29, accountant",
    "product": "running shoes",
    "who": "Rohan",
    "says": "Rohan says: \"I will buy what the good runners wear.\"",
    "moments": [
     {
      "text": "A health check shows borderline blood sugar; his doctor says \"walk or run every day\".",
      "stage": "PR",
      "factor": "Pe",
      "why": "a health change at his life stage."
     },
     {
      "text": "He joins his housing society's running group on WhatsApp and asks what shoes they use.",
      "stage": "IS",
      "factor": "So",
      "why": "a group as the source."
     },
     {
      "text": "He compares cushioning, fit for wide feet and price, and ignores colour.",
      "stage": "EA",
      "factor": "Pe",
      "why": "his body and lifestyle set the criteria."
     },
     {
      "text": "He buys the wide-fit shoe after the store lets him jog on a treadmill.",
      "stage": "PD",
      "factor": "Ps",
      "why": "trial changes his perception."
     },
     {
      "text": "After a week his knees feel fine and he runs 3 km without pain.",
      "stage": "PP",
      "factor": "Ps",
      "why": "performance meets expectation."
     },
     {
      "text": "He signs up for a 5 km run; two colleagues ask where he bought the shoes.",
      "stage": "PP",
      "factor": "So",
      "why": "he influences others."
     }
    ],
    "forecast": {
     "setup": "What does he buy?",
     "options": [
      "the costliest pair, worn by the group's best runner",
      "a mid-price cushioned shoe in wide fit after trying it on",
      "nothing; he runs in old sneakers"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "fit and cushioning he felt in a trial run",
      "the shoe the group's best runner wears",
      "the brightest colour"
     ],
     "key": 0,
     "why": "The trial on the treadmill decided, not the group's star."
    },
    "same": {
     "need": "comfort and an injury-free start, not image",
     "options": [
      "a 29-year-old who buys shoes to match outfits for Instagram",
      "a 52-year-old schoolteacher starting morning walks after knee pain who wants the most comfortable shoe",
      "a 17-year-old sprinter who wants racing spikes",
      "a collector of limited-edition sneakers"
     ],
     "key": 1,
     "why": "comfort is the shared need."
    }
   },
   {
    "id": "J10",
    "title": "The atta switch",
    "city": "Kanpur",
    "buyer": "Neelam, 44, buys for a family of five",
    "product": "wheat flour",
    "who": "Neelam",
    "says": "Neelam says: \"Atta is atta. Any brand will do.\"",
    "moments": [
     {
      "text": "Neelam buys the same 10 kg bag of atta every month without thinking.",
      "stage": "PD",
      "factor": "Ps",
      "why": "a routine purchase built by learning."
     },
     {
      "text": "This month the kirana is out of her brand. Her mother-in-law says: \"Get anything, but not the mixed kind.\"",
      "stage": "PR",
      "factor": "So",
      "why": "a stock-out creates a problem; family sets the limit."
     },
     {
      "text": "The shopkeeper offers two brands; one says \"MP sharbati wheat\", the kind her family has eaten for generations.",
      "stage": "EA",
      "factor": "Cu",
      "why": "regional taste guides the comparison."
     },
     {
      "text": "She buys the sharbati brand: it looks and smells like what she knows.",
      "stage": "PD",
      "factor": "Ps",
      "why": "perception of familiarity."
     },
     {
      "text": "The rotis come out softer and her husband notices.",
      "stage": "PP",
      "factor": "So",
      "why": "family feedback confirms the choice."
     },
     {
      "text": "Next month her old brand is back. She buys the new one again.",
      "stage": "PD",
      "factor": "Ps",
      "why": "a new habit is learned."
     }
    ],
    "forecast": {
     "setup": "Which does she buy?",
     "options": [
      "the sharbati brand",
      "the cheaper brand",
      "nothing; she waits for her brand"
     ],
     "key": 0
    },
    "said": {
     "options": [
      "whatever the shopkeeper pushed",
      "the cheaper bag",
      "the familiar sharbati taste her family knows"
     ],
     "key": 2,
     "why": "\"Any brand\" turned out to mean the taste she grew up with."
    },
    "same": {
     "need": "familiar taste, low effort, trusted quality",
     "options": [
      "a 44-year-old who switches atta every month for the best offer",
      "a 70-year-old retired man who has bought the same tea from the same shop for 30 years",
      "a 25-year-old fitness fan buying multigrain atta",
      "a restaurant buying 50 kg bags on price"
     ],
     "key": 1,
     "why": "habit and familiar quality are the need."
    }
   },
   {
    "id": "J11",
    "title": "The insurance renewal",
    "city": "Nagpur",
    "buyer": "Anil, 33, pharma salesman",
    "product": "two-wheeler insurance renewal",
    "who": "Anil",
    "says": "Anil says: \"Insurance is all the same. I will take the cheapest.\"",
    "moments": [
     {
      "text": "An SMS says his two-wheeler insurance expires in 7 days; he rides 80 km a day for work.",
      "stage": "PR",
      "factor": "Pe",
      "why": "his job makes cover essential."
     },
     {
      "text": "He remembers a colleague who paid a fine and a repair bill after riding uninsured.",
      "stage": "IS",
      "factor": "Ps",
      "why": "searching his own memory, shaped by learning."
     },
     {
      "text": "He compares his insurer's renewal quote with two online quotes; the difference is Rs 300.",
      "stage": "EA",
      "factor": "Pe",
      "why": "money."
     },
     {
      "text": "He renews: \"They settled my claim fast last year. Rs 300 is not worth the risk.\"",
      "stage": "PD",
      "factor": "Ps",
      "why": "attitudes from past experience."
     },
     {
      "text": "Two months later a minor fall; the claim is settled in 5 days.",
      "stage": "PP",
      "factor": "Ps",
      "why": "performance confirms his belief."
     },
     {
      "text": "He tells his sales team's WhatsApp group to check claim service, not just price.",
      "stage": "PP",
      "factor": "So",
      "why": "word of mouth in a work group."
     }
    ],
    "forecast": {
     "setup": "What does he do?",
     "options": [
      "switches to the cheapest online quote",
      "renews with his current insurer",
      "lets it lapse for a month"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the cheapest online quote",
      "claim service he trusts from last year",
      "whatever the dealer suggests"
     ],
     "key": 1,
     "why": "He paid Rs 300 more for the insurer that settled his last claim."
    },
    "same": {
     "need": "reliable claims and low hassle over lowest price",
     "options": [
      "a 33-year-old who always picks the cheapest premium online",
      "a 58-year-old shop owner who renews his shop's fire insurance with the agent who once fought for his claim",
      "a student who buys only because the dealer requires it",
      "a fleet company negotiating bulk rates"
     ],
     "key": 1,
     "why": "the shop owner buys trust in claims."
    }
   },
   {
    "id": "J12",
    "title": "Soybean seed for kharif",
    "city": "Vidisha",
    "buyer": "Ramkishan, 45, farms 6 acres",
    "product": "soybean seed",
    "who": "Ramkishan",
    "says": "Ramkishan says: \"I will take whatever gives the most yield.\"",
    "moments": [
     {
      "text": "Last kharif his soybean yield fell after the rains came late.",
      "stage": "PR",
      "factor": "Pe",
      "why": "an economic loss creates the need."
     },
     {
      "text": "He asks the village's most progressive farmer and the krishi kendra officer, and listens to a farm radio show.",
      "stage": "IS",
      "factor": "So",
      "why": "an opinion leader is the key source."
     },
     {
      "text": "He compares varieties on days to harvest, yield in his soil and price per bag.",
      "stage": "EA",
      "factor": "Pe",
      "why": "his farm and money set the criteria."
     },
     {
      "text": "He buys it and, as every year, sows only after the puja on the day the family priest names.",
      "stage": "PD",
      "factor": "Cu",
      "why": "custom sets the timing."
     },
     {
      "text": "The crop matures before the late rains and yields better; he feels he chose wisely.",
      "stage": "PP",
      "factor": "Ps",
      "why": "satisfaction."
     },
     {
      "text": "Three neighbours ask him which seed he used.",
      "stage": "PP",
      "factor": "So",
      "why": "he becomes an influencer himself."
     }
    ],
    "forecast": {
     "setup": "What does he buy?",
     "options": [
      "last year's seed",
      "the shorter-duration variety the progressive farmer used, after walking that field",
      "he switches to maize"
     ],
     "key": 1
    },
    "said": {
     "options": [
      "the highest yield printed on the bag",
      "the cheapest bag",
      "a variety he saw work in a neighbour's field"
     ],
     "key": 2,
     "why": "He trusted the field he walked, not the number on a bag."
    },
    "same": {
     "need": "lower risk, proven by neighbours",
     "options": [
      "a 45-year-old farmer who buys the cheapest seed available",
      "a 30-year-old poultry farmer who adopts a new vaccine only after seeing it work in a neighbour's shed",
      "a large agribusiness buying on contract",
      "a farmer who tries every new variety for fun"
     ],
     "key": 1,
     "why": "both buy what they have seen work nearby."
    }
   }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
