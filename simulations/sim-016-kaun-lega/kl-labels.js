/* SIM-016 Kaun Lega? Public labels: variables and values, benefits, product facts, bases, outcomes.
   Nothing secret lives here: no people, no segment names, no link between a segment letter and a benefit.
   All facts about the Pavikar Ek are invented and illustrative. */
(function (G) {
  'use strict';
  var L = {};

  // S06 6.3. Condition index = 1 + offset + (value number - 1). Index 0 = empty.
  L.VARS = [
    { v: 1, id: 'V1', name: 'Age', base: 'Demographic', offset: 0, seen: true,
      values: ['18 to 25', '26 to 40', '41 to 60', '61 and over'] },
    { v: 2, id: 'V2', name: 'Woman or man', base: 'Demographic', offset: 4, seen: true,
      values: ['Woman', 'Man'] },
    { v: 3, id: 'V3', name: 'Household income', base: 'Demographic', offset: 6, seen: true,
      values: ['Under Rs 30,000 a month', 'Rs 30,000 to 60,000 a month', 'Rs 60,000 to 1.2 lakh a month', 'Above Rs 1.2 lakh a month'] },
    { v: 4, id: 'V4', name: 'Occupation', base: 'Demographic', offset: 10, seen: true,
      values: ['Student', 'Delivery or gig rider', 'Salaried job', 'Homemaker', 'Own business or shop', 'Retired'] },
    { v: 5, id: 'V5', name: 'Lives in', base: 'Geographic', offset: 16, seen: true,
      values: ['Bhopal city', 'Small town', 'Village'] },
    { v: 6, id: 'V6', name: 'Kilometres a day', base: 'Behavioural', offset: 19, seen: true,
      values: ['Under 25', '25 to 75', 'Over 75'] },
    { v: 7, id: 'V7', name: 'Main use', base: 'Behavioural', offset: 22, seen: true,
      values: ['Work commute', 'Deliveries for a platform', 'Family errands', 'College, friends and leisure', 'Own business trips'] },
    { v: 8, id: 'V8', name: 'Two-wheeler at home', base: 'Behavioural', offset: 27, seen: true,
      values: ['First one for this person', 'Replacing a petrol one', 'Adding another'] },
    { v: 9, id: 'V9', name: 'Outlook on new technology', base: 'Psychographic', offset: 30, seen: false,
      values: ['Early adopter', 'Wait and watch', 'Sceptic'] },
    { v: 10, id: 'V10', name: 'What they want most', base: 'Behavioural', offset: 33, seen: false,
      values: ['Costs the least to run', 'Rides all day without stopping', 'Safe and easy for the whole family',
        'Looks sharp and connects to your phone', 'Peace of mind, with service close by', 'Quick, powerful and makes a statement'] },
    { v: 11, id: 'V11', name: 'Buying stage', base: 'Behavioural', offset: 39, seen: false,
      values: ['Ready this festive season', 'Still comparing', 'Just started thinking'] }
  ];
  L.MAXCOND = 42;

  // Phrases used to write a target in words.
  L.PHRASE = {
    1: ['aged 18 to 25', 'aged 26 to 40', 'aged 41 to 60', 'aged 61 and over'],
    3: ['with household income under Rs 30,000 a month', 'with household income of Rs 30,000 to 60,000 a month',
      'with household income of Rs 60,000 to 1.2 lakh a month', 'with household income above Rs 1.2 lakh a month'],
    4: ['who are students', 'who ride for delivery or gig apps', 'who have a salaried job', 'who are homemakers',
      'who run their own business or shop', 'who are retired'],
    5: ['who live in Bhopal city', 'who live in a small town', 'who live in a village'],
    6: ['who ride under 25 km a day', 'who ride 25 to 75 km a day', 'who ride over 75 km a day'],
    7: ['whose main use is the work commute', 'whose main use is deliveries for a platform', 'whose main use is family errands',
      'whose main use is college, friends and leisure', 'whose main use is own business trips'],
    8: ['for whom this would be their first two-wheeler', 'who are replacing a petrol two-wheeler', 'who are adding another two-wheeler at home'],
    9: ['who are early adopters of new technology', 'who wait and watch before trying new technology', 'who are sceptical of new technology'],
    10: ['who want most a scooter that costs the least to run', 'who want most a scooter that rides all day without stopping',
      'who want most a scooter that is safe and easy for the whole family', 'who want most a scooter that looks sharp and connects to their phone',
      'who want most peace of mind, with service close by', 'who want most a scooter that is quick, powerful and makes a statement'],
    11: ['who are ready to buy this festive season', 'who are still comparing', 'who have just started thinking about it']
  };

  L.BASES = {
    Demographic: 'who they are on paper',
    Geographic: 'where they live',
    Psychographic: 'how they think about new things',
    Behavioural: 'how they ride, use and buy'
  };
  L.BASE_ORDER = ['Demographic', 'Geographic', 'Psychographic', 'Behavioural'];

  // Benefits b1 to b6. "words" completes "the electric scooter that ...".
  L.BENEFITS = [
    { b: 1, label: 'Costs the least to run', words: 'costs the least to run' },
    { b: 2, label: 'Rides all day without stopping', words: 'rides all day without stopping' },
    { b: 3, label: 'Safe and easy for the whole family', words: 'is safe and easy for the whole family' },
    { b: 4, label: 'Looks sharp and connects to your phone', words: 'looks sharp and connects to your phone' },
    { b: 5, label: 'Peace of mind, with service close by', words: 'gives peace of mind, with service close by' },
    { b: 6, label: 'Quick, powerful and makes a statement', words: 'is quick, powerful and makes a statement' }
  ];

  // Product facts F1 to F7 (S08 8.3). "because" completes "... because ...".
  L.FACTS = [
    { f: 1, text: 'Costs about 25 paise a km to run (a petrol scooter costs about Rs 2.50 a km).', short: '25 paise a km to run',
      because: 'it costs about 25 paise a km to run' },
    { f: 2, text: 'Certified range 95 km; about 75 km in real city riding with a pillion; full charge at home in 5 hours. No battery swap.', short: '95 km certified, about 75 km real, 5-hour home charge',
      because: 'it is certified for 95 km and does about 75 km in real city riding' },
    { f: 3, text: 'Weighs 98 kg; low 770 mm seat; reverse gear for parking; 32 litre boot (a helmet and two shopping bags).', short: '98 kg, low 770 mm seat, reverse gear, 32 litre boot',
      because: 'it weighs 98 kg, with a low 770 mm seat, a reverse gear and a 32 litre boot' },
    { f: 4, text: 'Battery tested to the government\'s safety standard for electric two-wheelers; 5-year battery warranty.', short: 'Battery tested to the government safety standard, 5-year warranty',
      because: 'its battery is tested to the government safety standard, with a 5-year warranty' },
    { f: 5, text: 'Phone app with ride history and theft alert; LED lamps; six colours including matte.', short: 'Phone app, theft alert, six colours',
      because: 'it has a phone app, theft alert and six colours' },
    { f: 6, text: '0 to 40 km/h in 4.2 seconds; top speed 70 km/h.', short: '0 to 40 km/h in 4.2 seconds',
      because: 'it goes from 0 to 40 km/h in 4.2 seconds' },
    { f: 7, text: '16 service points and a home-service van across Bhopal district; only 2 service points in the small towns.', short: '16 service points and a home-service van in Bhopal district',
      because: 'it has 16 service points and a home-service van in Bhopal district' }
  ];
  // Which claims a fact makes believable (S06 6.4).
  L.SUPPORTS = { 1: [1], 2: [2], 3: [3], 4: [3, 5], 5: [4], 6: [6], 7: [5] };

  // Basis index (S06 6.12): 0 P1, 1 P2, 2 P5, 3 to 7 P3 with u1 to u5, 8 to 13 P4 with o1 to o6.
  L.USES = ['Work commute', 'Deliveries for a platform', 'Family errands', 'College, friends and leisure', 'Own business trips'];
  L.USERS = ['Students', 'Delivery or gig riders', 'Salaried people', 'Homemakers', 'Shop and business owners', 'Retired people'];
  L.basisInfo = function (i) {
    if (i === 0) return { t: 'P1', name: 'Attribute', words: 'Attribute' };
    if (i === 1) return { t: 'P2', name: 'Benefit', words: 'Benefit' };
    if (i === 2) return { t: 'P5', name: 'Competitor', words: 'Competitor: against the petrol scooter' };
    if (i >= 3 && i <= 7) return { t: 'P3', p: i - 2, name: 'Use occasion', words: 'Use occasion: ' + L.USES[i - 3].toLowerCase() };
    if (i >= 8 && i <= 13) return { t: 'P4', p: i - 7, name: 'User', words: 'User: ' + L.USERS[i - 8].toLowerCase() };
    return null;
  };

  L.OUTCOME_TILE = { BOUGHT: '', OLD: 'OLD', FAMILY: 'FAMILY', NOTYET: 'NOT YET', UNREACHED: 'NO TEAM' };
  L.POST_WORD = { DELIGHTED: 'DELIGHTED', SATISFIED: 'SATISFIED', DISAPPOINTED: 'DISAPPOINTED', MISLED: 'MISLED' };

  L.DIAG = [
    { name: 'Clear', why: 'One sharp idea that most of your target wants, with proof behind it.' },
    { name: 'Over-positioned', why: 'Three claims. The mind keeps one clear idea; a list blurs it.' },
    { name: 'Confused', why: 'Two of your claims pull against each other, so buyers do not know what you stand for.' },
    { name: 'Doubtful', why: 'Your first claim has no proof from the product sheet, so sceptics ignore it.' },
    { name: 'Under-positioned', why: 'Your first claim is what fewer than 4 in 10 of your target really want most.' }
  ];

  L.STAGES = ['Problem recognition', 'Information search', 'Evaluation of alternatives', 'Purchase decision', 'Post-purchase'];
  L.FACTORS = {
    Cu: { name: 'Cultural', meaning: 'festivals, customs, region, values learned growing up' },
    So: { name: 'Social', meaning: 'family, friends, groups, people you look up to' },
    Pe: { name: 'Personal', meaning: 'age, life stage, job, money' },
    Ps: { name: 'Psychological', meaning: 'fears, beliefs, perception, learning from experience' }
  };

  L.QUESTIONS = {
    A: 'Why would you buy an electric scooter?',
    B: 'What happened that made you start thinking about a new two-wheeler?',
    C: 'Where are you getting information, and whom have you asked?',
    D: 'When you compare options, what matters most, and what next?',
    E: 'Who else has a say in this purchase?',
    F: 'When will you buy, and what would make you regret it later?'
  };

  G.KLL = L;
})(typeof window !== 'undefined' ? window : globalThis);
