/* SIM-021 Cut Through, solo mode Thumb Stop: content bank (spec S14 14.4 to 14.9).
   Public by design: solo items are not secrets. Every brand, figure and campaign here is invented and
   illustrative. Options are stored key first; the engine shuffles them per play. MIT licence. */
(function (G) {
  'use strict';
  // Solo brands. Social senders carry a short sender name on their chip so a card that shows only the
  // sender can be matched; their look-alike foils carry the same sender (S14 14.4.2).
  var BRANDS = {
    1: { lat: 'Chuskara Chai', dev: 'चुस्कारा', cat: 'tea' },
    2: { lat: 'Nimbuli Soap', dev: 'निम्बुली', cat: 'soap' },
    3: { lat: 'Taarnet', dev: 'तारनेट', cat: 'mobile data' },
    4: { lat: 'Khetkhush Seeds', dev: 'खेतखुश', cat: 'wheat seed' },
    5: { lat: 'Jal Bachao Abhiyan, Jal Board', dev: 'जल बचाओ अभियान, जल बोर्ड', cat: 'social: water' },
    6: { lat: 'ORS Abhiyan, Health Department', dev: 'ओआरएस अभियान, स्वास्थ्य विभाग', cat: 'social: child health' },
    7: { lat: 'Bazaarghar', dev: 'बाज़ारघर', cat: 'supermarket' },
    8: { lat: 'Kaksha Kona', dev: 'कक्षा कोना', cat: 'learning app' },
    9: { lat: 'Roshanghar LED', dev: 'रोशनघर', cat: 'LED bulb' },
    10: { lat: 'Khastaghar Namkeen', dev: 'खस्ताघर', cat: 'snack' },
    11: { lat: 'Chalchala Bus', dev: 'चलचला', cat: 'bus service' },
    12: { lat: 'Sabka Vote, Election Office', dev: 'सबका वोट, निर्वाचन कार्यालय', cat: 'social: voter registration' }
  };
  // Name shown on a card (shorter than the chip name for the social senders).
  var CARDNAME = {
    1: ['Chuskara', 'चुस्कारा'], 2: ['Nimbuli', 'निम्बुली'], 3: ['Taarnet', 'तारनेट'], 4: ['Khetkhush', 'खेतखुश'],
    5: ['Jal Board', 'जल बोर्ड'], 6: ['Health Department', 'स्वास्थ्य विभाग'], 7: ['Bazaarghar', 'बाज़ारघर'],
    8: ['Kaksha Kona', 'कक्षा कोना'], 9: ['Roshanghar', 'रोशनघर'], 10: ['Khastaghar', 'खस्ताघर'],
    11: ['Chalchala', 'चलचला'], 12: ['Election Office', 'निर्वाचन कार्यालय']
  };
  var FOILS = {
    1: { lat: 'Chuskee Chai', dev: 'चुस्की' }, 2: { lat: 'Nimbola Soap', dev: 'निम्बोला' }, 3: { lat: 'Taarzone', dev: 'तारज़ोन' },
    4: { lat: 'Khetbahar Seeds', dev: 'खेतबहार' }, 5: { lat: 'Boond Boond Abhiyan, Jal Board', dev: 'बूँद बूँद अभियान, जल बोर्ड' },
    6: { lat: 'Nanha Kavach Abhiyan, Health Department', dev: 'नन्हा कवच अभियान, स्वास्थ्य विभाग' }, 7: { lat: 'Bazaarwala Mart', dev: 'बाज़ारवाला मार्ट' },
    8: { lat: 'Kaksha Plus', dev: 'कक्षा प्लस' }, 9: { lat: 'Roshanpur LED', dev: 'रोशनपुर' }, 10: { lat: 'Khastawala Mix', dev: 'खस्तावाला मिक्स' },
    11: { lat: 'Chaltichal Bus', dev: 'चलतीचल' }, 12: { lat: 'Har Vote Abhiyan, Election Office', dev: 'हर वोट अभियान, निर्वाचन कार्यालय' }
  };
  var NA = 'No action was asked';
  // A card: icons; lines [lang, size, text]; bl / bd = Latin / Devanagari brand size ('L', 'S' or null);
  // bdText overrides the Devanagari brand text. msg / act: key first.
  function ad(id, b, icons, lines, bl, bd, meant, msg, act, T, V, reveal, bdText) {
    return { id: id, b: b, icons: icons, lines: lines, bl: bl, bd: bd, bdText: bdText || null, meant: meant, msg: msg, act: act, T: T, V: V, reveal: reveal };
  }
  var ADS = [
    ad('TA01', 1, ['cup', 'sun'], [['EN', 'L', 'Morning starts here.']], 'S', null, 'A strong tea that wakes you up',
      ['A strong morning tea', 'A breakfast cafe opening', 'An alarm clock app', 'A sunscreen'], [NA, 'Buy at the kirana', 'Visit the cafe', 'Download the app'],
      'LINK', 'FIELD', 'A cup and a sun is every tea ad. The brand sat small in a corner, in English.'),
    ad('TA02', 1, ['cup'], [['HI', 'L', '₹10 में 20 कप'], ['HI', 'M', 'दुकान पर माँगें']], 'L', 'L', '20 cups of tea for ₹10',
      ['20 cups of tea for ₹10', 'Tea at ₹20 a cup', 'Win 10 free cups', 'Tea with 20% more milk'], ['Ask for it at the shop', 'Call a number', 'Visit a tea stall', NA],
      'CLEAR', 'CLEAR', 'Brand big in both scripts, one number, one action.'),
    ad('TA03', 1, ['cup', 'jar', 'plane'], [['EN', 'M', 'Assam-Darjeeling CTC blend, 18-month aged, rich aroma, try the new jar, win a trip!']], 'S', null, 'A new jar of rich-aroma tea',
      ['A new tea jar with a rich aroma', 'A travel company', 'Assam tea is cheaper now', 'A coffee blend'], ['Try the new jar', 'Book a trip', 'Enter a contest online', NA],
      'LOAD', 'FIELD', 'Five messages in 2.5 seconds. Most viewers kept the trip, not the tea.'),
    ad('TA04', 2, ['lemon', 'drop'], [['EN', 'L', 'Nimbuli. Kills 99.9% germs.']], 'L', null, 'Kills germs',
      ['Kills germs', 'Smells of lemon', 'For washing clothes', 'Makes skin glow'], [NA, 'Buy a pack of 4', 'Visit a doctor', 'Call the helpline'],
      'CLUT', 'FIELD', 'Every soap says 99.9%. Nothing here was only Nimbuli\u2019s.'),
    ad('TA05', 2, ['lemon', 'child'], [['HI', 'L', 'नींबू की ताज़गी, ₹10'], ['HI', 'M', 'हर किराने पर']], 'S', 'L', 'Lemon-fresh soap for ₹10',
      ['Lemon-fresh soap for ₹10', 'A lemon drink for children', 'Germ protection at school', 'Free lemons with soap'], ['Buy at any kirana', 'Order online', 'Visit a clinic', NA],
      'CLEAR', 'SYMB', 'No bar of soap in the picture: a lemon and a child read as a drink to many viewers.'),
    ad('TA06', 2, ['leaf'], [['EN', 'L', 'Nimbuli. Now in a paper wrap. Eco-friendly!']], 'L', null, 'The soap now comes in paper, not plastic',
      ['Soap now wrapped in paper, not plastic', 'A new herbal soap', 'A paper company', 'Soap made from leaves'], [NA, 'Recycle your wrapper', 'Plant a tree', 'Buy two packs'],
      'VAGUE', 'FIELD', '\u2018Eco-friendly\u2019 gave nothing to check; many took it as a herbal soap.'),
    ad('TA07', 3, ['signal', 'phone'], [['EN', 'L', 'Unlimited 5G*'], ['EN', 'S', 'T&C apply. Recharge now']], 'S', null, 'Unlimited 5G data',
      ['Unlimited 5G data', 'A new phone', 'Free calls abroad', 'A TV channel'], ['Recharge your number', 'Buy a phone', 'Visit a store', NA],
      'LINK', 'FIELD', 'Every network says unlimited. The name was the smallest thing on the card.'),
    ad('TA08', 3, ['phone', 'calendar'], [['HI', 'L', '₹99 में 28 दिन'], ['HI', 'M', 'कहीं भी रिचार्ज करें']], null, 'L', '28 days of service for ₹99',
      ['28 days for ₹99', '99 days for ₹28', 'A phone for ₹99', '28 GB free'], ['Recharge anywhere', 'Buy a SIM at a store', 'Call customer care', NA],
      'CLEAR', 'CLEAR', 'One price, one period, one action, brand in Hindi.'),
    ad('TA09', 3, ['star', 'phone', 'ball'], [['EN', 'M', 'Taarnet x Cricket Mania: watch, win, share, stream, refer and earn']], 'S', null, 'Watch cricket on this data pack',
      ['Watch cricket matches with this pack', 'A cricket bat sale', 'A sports shoe brand', 'A bank offer'], ['Recharge to watch', 'Refer friends to earn', 'Buy match tickets', NA],
      'LOAD', 'FIELD', 'Six verbs, one card. Viewers could not tell which one was the point.'),
    ad('TA10', 4, ['wheat', 'rupee'], [['HI', 'L', 'प्रति एकड़ 4 क्विंटल ज़्यादा'], ['HI', 'M', 'कृषि केंद्र से लें']], null, 'L', '4 quintals more wheat per acre',
      ['4 quintals more wheat per acre', 'Wheat flour at ₹4', 'A fertiliser', 'A loan for farmers'], ['Buy at the agri centre', 'Apply at the bank', 'Call an expert', NA],
      'CLEAR', 'CLEAR', 'A farmer\u2019s number, in a farmer\u2019s words.'),
    ad('TA11', 4, ['wheat'], [['EN', 'M', 'High-yield HD-variant hybrid. Rust resistant. Superior germination.']], 'S', null, 'High-yield wheat seed that resists disease',
      ['High-yield wheat seed that resists disease', 'Rust-proof paint', 'A tractor', 'Organic flour'], [NA, 'Visit the farm fair', 'Call the dealer', 'Buy two bags'],
      'FIELD', 'FIELD', 'Seed jargon. Even town readers who read English did not share the words.'),
    ad('TA12', 4, ['face', 'sun', 'wheat'], [], 'S', null, 'Khetkhush seeds give a happy harvest',
      ['Khetkhush seeds give a happy harvest', 'A farm insurance scheme', 'A tractor company', 'A government scheme'], [NA, 'Buy seeds', 'Register for a scheme', 'Visit a fair'],
      'LINK', 'LINK', 'A pretty picture that any brand could own.'),
    ad('TA13', 5, ['tap', 'drop'], [['HI', 'L', 'टपकता नल = रोज़ 20 लीटर बर्बाद'], ['HI', 'M', 'आज ही ठीक कराएँ']], null, 'S', 'A dripping tap wastes 20 litres a day; fix it',
      ['A dripping tap wastes 20 litres a day', 'Buy a new tap brand', 'Water bills are going up', 'Water supply cut tomorrow'], ['Get your tap fixed today', 'Pay your water bill', 'Store water', NA],
      'CLEAR', 'CLEAR', 'A specific behaviour and a reason. Social marketing that tells you what to do.', 'भूमिपुर जल बोर्ड'),
    ad('TA14', 5, ['globe', 'drop'], [['EN', 'L', 'Save water. Save life. Every drop counts.']], null, null, 'Save water at home by fixing leaks',
      ['Save water at home', 'A mineral water brand', 'Rain is coming', 'Donate to a charity'], [NA, 'Fix your tap', 'Pay your bill', 'Donate money'],
      'VAGUE', 'FIELD', 'A slogan with no behaviour in it: what exactly should I do?'),
    ad('TA15', 5, ['earth-crack', 'child'], [['HI', 'L', 'पानी नहीं तो कल नहीं']], null, 'S', 'Without water there is no future, so conserve',
      ['Without water there is no future', 'A drought relief camp', 'A farm pump sale', 'An earthquake warning'], [NA, 'Fix leaks at home', 'Visit the relief camp', 'Buy a pump'],
      'VAGUE', 'SYMB', 'Cracked earth read as an earthquake to some; nobody was told what to do.', 'जल बोर्ड'),
    ad('TA16', 6, ['packet', 'child', 'drop'], [['HI', 'L', 'दस्त में ORS + ज़िंक, 14 दिन'], ['HI', 'M', 'आशा दीदी से मुफ़्त']], null, 'S', 'For diarrhoea give ORS and zinc for 14 days',
      ['For diarrhoea give ORS and zinc for 14 days', 'A new energy drink', 'Zinc tablets for strong bones', 'Vaccination on Sunday'], ['Get them free from the ASHA worker', 'Buy them at a pharmacy', 'Go to the district hospital', NA],
      'CLEAR', 'CLEAR', 'Behaviour, dose, where to get it free, and a sender people trust.', 'स्वास्थ्य विभाग, भूमिपुर'),
    ad('TA17', 6, ['packet'], [['EN', 'L', 'Oral Rehydration Salts. Prevents dehydration. WHO-recommended.']], null, null, 'ORS prevents dehydration',
      ['ORS prevents dehydration', 'A sports drink', 'A WHO job notice', 'Salt for cooking'], [NA, 'Ask the ASHA worker', 'Buy a sports drink', 'Call a helpline'],
      'CLEAR', 'FIELD', 'Clear to an English reader, blank to the mothers it was for.'),
    ad('TA18', 6, ['packet', 'glass', 'heart'], [['HI', 'L', 'घोल पिलाओ']], null, null, 'Give the child ORS solution',
      ['Give the child ORS solution', 'A sherbet brand', 'Drink more milk', 'A cough syrup'], ['Give the solution', 'Buy sherbet', 'Visit a doctor', NA],
      'LINK', 'SYMB', 'No sender and no name on the packet; a glass and a heart looked like sherbet.'),
    ad('TA19', 7, ['bag', 'rupee'], [['HI', 'L', 'अपना थैला लाओ, ₹2 वापस']], 'L', 'L', 'Bring your own bag, get ₹2 back',
      ['Bring your own bag, get ₹2 back', 'Bags sold for ₹2', '2% off everything', 'A free bag with every purchase'], ['Bring your bag to Bazaarghar', 'Buy a cloth bag', 'Shop online', NA],
      'CLEAR', 'CLEAR', 'A specific green action with a reason to do it today.'),
    ad('TA20', 7, ['leaf', 'globe'], [['EN', 'L', 'Bazaarghar goes GREEN. Planet-positive shopping.']], 'L', null, 'The store now uses cloth bags, not plastic',
      ['Cloth bags instead of plastic', 'A new vegetable section', 'A tree-planting event', 'The store painted its walls green'], [NA, 'Bring a bag', 'Plant a tree', 'Shop on Sunday'],
      'VAGUE', 'FIELD', '\u2018Planet-positive\u2019 says nothing anyone can check. Greenwashing decodes to nothing.'),
    ad('TA21', 7, ['bag', 'leaf'], [['HI', 'L', 'थैला']], 'S', null, 'Bring a cloth bag when you shop',
      ['Bring a cloth bag when you shop', 'A bag shop opening', 'Tea leaves on sale', 'A tailor service'], ['Bring your own bag', 'Buy a bag', 'Visit the tailor', NA],
      'LINK', 'LINK', 'One word and a bag. Whose bag? The name was too small to own the idea.'),
    ad('TA22', 8, ['book', 'phone', 'star', 'clock'], [['EN', 'M', 'Kaksha Kona: Board prep, doubt-solving 24x7, live classes, mock tests, AI tutor, scholarship test!']], 'S', null, 'Ask study doubts any time, day or night',
      ['Ask doubts any time, day or night', 'A scholarship for toppers', 'A coaching centre', 'A phone for students'], ['Download the app', 'Sit the scholarship test', 'Visit the centre', NA],
      'LOAD', 'FIELD', 'Six offers in one card. The scholarship shouted loudest.'),
    ad('TA23', 8, ['moon', 'book'], [['HI', 'L', 'रात 11 बजे भी डाउट? पूछो'], ['HI', 'M', 'ऐप मुफ़्त']], 'S', 'L', 'You can ask study doubts even at 11 pm',
      ['Ask study doubts even at 11 pm', 'Night classes at a school', 'A sleep app', 'A study lamp sale'], ['Download the free app', 'Join night classes', 'Buy a lamp', NA],
      'CLEAR', 'CLEAR', 'One moment from the student\u2019s own life, one action.'),
    ad('TA24', 8, ['child', 'trophy'], [['EN', 'L', 'Topper\u2019s choice']], 'S', null, 'Toppers use this app',
      ['Toppers use this app', 'A sports trophy shop', 'Results are out', 'A school admission'], [NA, 'Download the app', 'Visit the shop', 'Check results'],
      'CLUT', 'FIELD', 'Every coaching ad says topper. Nothing marked it as Kaksha Kona\u2019s.'),
    ad('TA25', 9, ['bulb', 'rupee'], [['HI', 'L', '9 वॉट में 60 वॉट जैसी रोशनी'], ['HI', 'M', 'बिजली की दुकान पर']], 'L', 'L', 'A 9-watt bulb as bright as an old 60-watt one',
      ['A 9-watt bulb as bright as 60 watts', 'A bill discount scheme', 'A 60-watt bulb for ₹9', 'A solar panel offer'], ['Buy at an electrical shop', 'Apply for the scheme', 'Call an electrician', NA],
      'CLEAR', 'CLEAR', 'Old watts the buyer already knows, compared with the new.'),
    ad('TA26', 9, ['bulb'], [['EN', 'M', 'Roshanghar: Lumens 806, CRI>80, 25,000 hrs']], 'L', null, 'A bright bulb that lasts a very long time',
      ['A bright bulb that lasts very long', 'A phone spec sheet', 'A torch', 'A power bank'], [NA, 'Buy online', 'Compare models', 'Visit a store'],
      'FIELD', 'FIELD', 'Engineer\u2019s words. The buyer\u2019s question is \u2018how bright, how long, how much\u2019.'),
    ad('TA27', 9, ['bulb', 'leaf', 'globe'], [['EN', 'L', 'Roshanghar. Light that loves the earth.']], 'L', null, 'It uses less electricity',
      ['It uses less electricity', 'A plant-based bulb', 'A garden light', 'A charity'], [NA, 'Buy a bulb', 'Plant a tree', 'Donate'],
      'VAGUE', 'FIELD', '\u2018Loves the earth\u2019 is not a claim anyone can check. Say the watts or the rupees.'),
    ad('TA28', 10, ['packet', 'cup'], [['HI', 'L', 'चाय के साथ'], ['HI', 'L', '₹5']], 'L', 'L', 'A ₹5 crunchy snack for tea time',
      ['A ₹5 snack for tea time', 'A tea brand', 'A ₹5 biscuit', 'A sweet shop'], [NA, 'Buy a pack of 10', 'Visit the shop', 'Order online'],
      'CLEAR', 'CLEAR', 'Simple, local, priced. Clear even with no action line.'),
    ad('TA29', 10, ['croc', 'packet'], [['EN', 'L', 'Crunch-o-saurus is here!']], 'S', null, 'A new crunchy snack is launched',
      ['A new crunchy snack is launched', 'A dinosaur movie', 'A toy shop', 'A zoo opening'], [NA, 'Buy the pack', 'Watch the movie', 'Visit the zoo'],
      'LINK', 'FIELD', 'People remembered the crocodile. The crocodile is not the brand.'),
    ad('TA30', 10, ['leaf', 'packet'], [['HI', 'L', 'नया: पुदीना मसाला']], null, 'L', 'A new mint masala flavour',
      ['A new mint masala flavour', 'A mint chutney', 'Mint plants for sale', 'A mouth freshener'], [NA, 'Try it at the stall', 'Buy plants', 'Order chutney'],
      'CLEAR', 'CLEAR', 'One new thing, in the buyer\u2019s words.'),
    ad('TA31', 11, ['bus', 'clock'], [['HI', 'L', 'भूमिपुर से लखनऊ, हर घंटे'], ['HI', 'M', 'टिकट बस अड्डे पर']], 'L', 'L', 'A bus from Bhoomipur to Lucknow every hour',
      ['A bus to Lucknow every hour', 'A train to Lucknow', 'A taxi app', 'A one-hour trip'], ['Buy a ticket at the bus stand', 'Book on the app', 'Call the depot', NA],
      'CLEAR', 'CLEAR', 'Where, how often, where to buy.'),
    ad('TA32', 11, ['bus', 'phone', 'star', 'bed'], [['EN', 'M', 'Chalchala: AC sleeper, live tracking, women-safety SOS, charging point, blanket, water, 10% off on app']], 'S', null, 'A safe AC sleeper bus with live tracking',
      ['A safe AC sleeper bus with live tracking', 'A blanket shop', 'A women\u2019s helpline', 'A phone charger'], ['Book on the app for 10% off', 'Call the helpline', 'Buy a charger', NA],
      'LOAD', 'FIELD', 'Seven features; viewers kept whichever one they noticed first.'),
    ad('TA33', 11, ['bus', 'heart'], [['EN', 'L', 'Feel the journey.']], 'S', null, 'A comfortable bus service',
      ['A comfortable bus service', 'A travel vlog', 'A dating app', 'A tour package'], [NA, 'Book a seat', 'Follow the vlog', 'Download the app'],
      'VAGUE', 'FIELD', 'A feeling with no fact. Even town viewers guessed.'),
    ad('TA34', 12, ['ballot', 'hand', 'calendar'], [['HI', 'L', '18 साल के हुए? 30 तारीख तक वोटर बनें'], ['HI', 'M', 'बूथ पर फ़ॉर्म भरें']], null, 'S', 'If you are 18, register as a voter by the 30th',
      ['Register as a voter by the 30th', 'Vote on the 30th', 'An exam for 18-year-olds', 'A job fair'], ['Fill the form at the booth', 'Vote on polling day', 'Call a helpline', NA],
      'CLEAR', 'CLEAR', 'Who, what, by when, where. A civic behaviour made specific.', 'ज़िला निर्वाचन कार्यालय'),
    ad('TA35', 12, ['hand', 'star'], [['EN', 'L', 'Democracy needs you! Be the change.']], null, null, 'Register and vote',
      ['Register and vote', 'Join a political party', 'A charity drive', 'A protest'], [NA, 'Register at the booth', 'Join the party', 'Donate'],
      'VAGUE', 'FIELD', 'Big words, no behaviour, no sender.'),
    ad('TA36', 12, ['finger-mark'], [['HI', 'L', 'आपकी उँगली, आपकी ताक़त']], null, null, 'Go and vote',
      ['Go and vote', 'A nail polish', 'A fingerprint ID camp', 'A hand-wash campaign'], ['Vote on polling day', 'Buy nail polish', 'Visit the camp', NA],
      'LINK', 'LINK', 'No sender at all. Who is asking, and why should I trust them?')
  ];
  var SETS = [
    ['TA01', 'TA13', 'TA22'], ['TA05', 'TA16', 'TA32'], ['TA08', 'TA20', 'TA29'], ['TA10', 'TA27', 'TA35'],
    ['TA02', 'TA17', 'TA24'], ['TA04', 'TA19', 'TA36'], ['TA07', 'TA23', 'TA30'], ['TA11', 'TA14', 'TA31'],
    ['TA03', 'TA18', 'TA25'], ['TA06', 'TA21', 'TA34'], ['TA09', 'TA15', 'TA28'], ['TA12', 'TA26', 'TA33']
  ];
  var FILLERS = [
    { id: 'F01', lat: 'Rangoti Sarees', dev: 'रंगोटी', icons: ['saree'], lines: [['HI', 'L', 'शादी सीज़न सेल'], ['EN', 'M', '30% off']] },
    { id: 'F02', lat: 'Ghumakkad Tyres', dev: 'घुमक्कड़', icons: ['tyre'], lines: [['HI', 'L', 'चलते रहो'], ['EN', 'M', '2-year guarantee']] },
    { id: 'F03', lat: 'Padhaku Coaching Point', dev: 'पढ़ाकू', icons: ['book', 'star'], lines: [['EN', 'L', 'Class 12 batch'], ['HI', 'M', 'नया बैच सोमवार से']] },
    { id: 'F04', lat: 'Shubhlagan Tent House', dev: 'शुभलगन', icons: ['tent'], lines: [['HI', 'L', 'शादी, जन्मदिन, जागरण']] },
    { id: 'F05', lat: 'Chamakdhan Jewellers', dev: 'चमकधन', icons: ['ring'], lines: [['HI', 'L', 'धनतेरस ऑफ़र'], ['EN', 'M', 'No making charge']] },
    { id: 'F06', lat: 'Gulmeher Agarbatti', dev: 'गुलमेहर', icons: ['flower'], lines: [['HI', 'L', 'हर घर में खुशबू']] },
    { id: 'F07', lat: 'Patangbaaz Kites', dev: 'पतंगबाज़', icons: ['kite'], lines: [['HI', 'L', 'मकर संक्रांति स्पेशल']] },
    { id: 'F08', lat: 'Siyahi Pens', dev: 'सियाही', icons: ['pen'], lines: [['EN', 'L', 'Smooth writing, ₹10']] },
    { id: 'F09', lat: 'Chakkidhan Atta', dev: 'चक्कीधन', icons: ['sack'], lines: [['HI', 'L', 'चक्की पिसा आटा']] },
    { id: 'F10', lat: 'Lalten Cafe', dev: 'लालटेन', icons: ['lantern', 'cup'], lines: [['EN', 'L', 'Open till midnight']] }
  ];
  var BLOCKS = {
    FIELD: { name: 'Field of experience', line: 'The idea sat in words or symbols this receiver does not share.' },
    LINK: { name: 'Brand not linked', line: 'The picture may be remembered; the name was not part of the idea.' },
    CLUT: { name: 'Clutter', line: 'It looked and sounded like every other ad in its category.' },
    LOAD: { name: 'Overload', line: 'Too many messages for 2.5 seconds; viewers kept the wrong one.' },
    VAGUE: { name: 'Vague claim', line: 'Nothing specific to decode or check.' },
    SYMB: { name: 'Symbol misread', line: 'The picture meant something else to this receiver.' },
    CLEAR: { name: 'Clear', line: 'One idea, the brand inside it, readable by this lens.' },
    NOISE: { name: 'Physical noise', line: 'The call, the notification or the slow network took the message.' }
  };
  var TOOLS = ['Advertising', 'Personal selling', 'Sales promotion', 'Public relations', 'Direct marketing', 'Social share'];
  var STEPS = ['Attention', 'Linking', 'Meaning', 'Action'];
  // Fix desk cases (S14 14.9). L = [Noticed, Linked, Decoded, Acted] out of 100 reached.
  function cs(id, ctx, L, step, best, bestWhy, ok, okWhy, reveal) { return { id: id, ctx: ctx, L: L, step: step, best: best, bestWhy: bestWhy, ok: ok, okWhy: okWhy, reveal: reveal }; }
  var CASES = [
    cs('C01', 'A ₹5 mosquito cream painted on village walls.', [70, 25, 20, 12], 'Linking', 'Advertising', 'Repaint with the brand inside the picture, in Hindi.', 'Personal selling', 'A haat stall that names it.', 'They loved the sleeping child. Few knew whose child it was.'),
    cs('C02', 'A ₹3,000 power-saving fan on town hoardings.', [60, 50, 12, 18], 'Meaning', 'Personal selling', 'A shop demo answers \u201cis it worth it?\u201d', 'Advertising', 'Say rupees saved a year, not watts.', 'They knew the brand. They did not know why it was worth ₹1,300 more.'),
    cs('C03', 'A delivery app\u2019s reel shown at 8 pm.', [20, 16, 13, 9], 'Attention', 'Advertising', 'A medium and time that reach the target, repeated.', 'Social share', 'People pass it on.', 'The few who saw it understood it. Almost nobody saw it.'),
    cs('C04', 'A detergent refill station launch.', [65, 55, 45, 8], 'Action', 'Sales promotion', '₹5 off the first refill, this week.', 'Direct marketing', 'A message to families near the store.', 'They understood and agreed. Nothing made them bring a bottle today.'),
    cs('C05', 'A college campaign: pillion riders, wear a helmet.', [50, 40, 32, 6], 'Action', 'Personal selling', 'Peers at the gate, a pledge, face to face.', 'Sales promotion', 'A free strap check now.', 'Behaviour change needs a push at the moment of choice, not more awareness.'),
    cs('C06', 'A mosquito cream after a rumour about rashes.', [80, 70, 20, 25], 'Meaning', 'Public relations', 'A credible third party answers the rumour.', 'Personal selling', 'Answer the worry face to face.', 'They knew the brand, but the rumour had rewritten the message.'),
    cs('C07', 'An LED bulb ad listing lumens and CRI.', [55, 45, 9, 14], 'Meaning', 'Advertising', 'Re-encode: \u201cas bright as your old 60 W, half the bill\u201d.', 'Personal selling', 'The shopkeeper explains.', 'The brand was seen and named. The words were an engineer\u2019s.'),
    cs('C08', 'A district voter-registration drive.', [30, 25, 20, 15], 'Attention', 'Public relations', 'A news story every family hears.', 'Social share', 'Young voters forward it.', 'Clear and trusted, but seen by too few.'),
    cs('C09', 'A bus app ad seen by regular travellers.', [62, 50, 40, 6], 'Action', 'Direct marketing', 'A personal message with a booking link to past travellers.', 'Sales promotion', '10% off the first booking.', 'They know you and believe you; they still book at the counter.'),
    cs('C10', 'A lemon soap whose rival uses the same yellow pack.', [75, 15, 12, 9], 'Linking', 'Advertising', 'A distinct brand cue that only you use.', 'Personal selling', 'The shopkeeper names it at the counter.', 'Most remembered the ad and gave it to the rival.'),
    cs('C11', 'A wheat seed sold through agri centres.', [40, 36, 30, 6], 'Action', 'Personal selling', 'A field demonstration on a neighbour\u2019s plot.', 'Sales promotion', 'A free sample packet.', 'Farmers believe a plot they can walk through.'),
    cs('C12', 'A tea brand\u2019s single newspaper ad.', [25, 20, 16, 12], 'Attention', 'Advertising', 'Repeat it where tea buyers look.', 'Social share', 'More people see it when others pass it on.', 'Good ad, one exposure, lost in the paper.')
  ];
  // Line icons, 64 x 64, drawn for this game (stroke only). Each has a plain-words label for screen readers.
  var ICONS = {
    cup: ['a cup of tea', 'M14 26h30v12a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z M44 30h4a6 6 0 0 1 0 12h-4 M22 10c-3 4 3 6 0 10 M32 10c-3 4 3 6 0 10'],
    sun: ['a sun', 'M32 22a10 10 0 1 0 0.01 0z M32 6v8 M32 50v8 M6 32h8 M50 32h8 M13 13l6 6 M45 45l6 6 M51 13l-6 6 M19 45l-6 6'],
    jar: ['a jar', 'M20 14h24v6H20z M18 20h28v32a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z M24 32h16v10H24z'],
    plane: ['an aeroplane', 'M6 34l22-4 10-20h6l-4 20 18 3v5l-18-1-4 15h-6l2-15-26 2z'],
    lemon: ['a lemon', 'M10 32c0-12 10-20 22-20s22 8 22 20-10 20-22 20S10 44 10 32z M6 32h4 M54 32h4 M22 30c4-6 12-8 18-4'],
    drop: ['a drop of water', 'M32 8C24 22 18 30 18 38a14 14 0 0 0 28 0c0-8-6-16-14-30z'],
    child: ['a child', 'M32 9a7 7 0 1 0 0.01 0z M32 23v18 M20 30h24 M32 41l-8 15 M32 41l8 15'],
    leaf: ['a leaf', 'M12 52C12 24 32 12 52 12c0 24-14 40-40 40z M12 52L38 26'],
    signal: ['phone signal bars', 'M12 52v-6 M22 52v-14 M32 52v-22 M42 52v-30 M52 52v-38'],
    phone: ['a mobile phone', 'M24 8h16a4 4 0 0 1 4 4v40a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z M28 50h8'],
    calendar: ['a calendar', 'M10 14h44v40H10z M10 24h44 M20 8v10 M44 8v10 M18 32h6 M30 32h6 M42 32h6 M18 42h6 M30 42h6'],
    star: ['a star', 'M32 8l7 16 17 1-13 11 4 17-15-9-15 9 4-17-13-11 17-1z'],
    wheat: ['an ear of wheat', 'M32 58V10 M32 18l-8-7 M32 18l8-7 M32 28l-9-7 M32 28l9-7 M32 38l-9-7 M32 38l9-7 M32 48l-8-6 M32 48l8-6'],
    rupee: ['a rupee sign', 'M20 12h26 M20 22h26 M20 12h8a10 10 0 0 1 0 20h-8l20 22'],
    face: ['a smiling face', 'M32 10a22 22 0 1 0 0.01 0z M24 26v2 M40 26v2 M22 38c6 6 14 6 20 0'],
    tap: ['a water tap', 'M8 24h28a8 8 0 0 1 8 8v6 M30 24v-8 M22 16h16 M44 46c-2 3-2 5 0 6 2-1 2-3 0-6z'],
    globe: ['a globe', 'M32 10a22 22 0 1 0 0.01 0z M10 32h44 M32 10c-9 8-9 36 0 44 M32 10c9 8 9 36 0 44'],
    'earth-crack': ['cracked dry earth', 'M6 30h52v22H6z M30 30l-5 8 7 4-5 10 M14 30l3 6 M48 30l-4 7 5 5'],
    packet: ['a packet', 'M16 12h32l-4 6v32a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V18z M24 32h16 M24 40h10'],
    glass: ['a glass', 'M18 12h28l-4 42H22z M20 26h24'],
    heart: ['a heart', 'M32 54C14 40 8 32 8 22a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 10-6 18-24 32z'],
    bag: ['a cloth bag', 'M14 24h36l-4 30H18z M24 24v-6a8 8 0 0 1 16 0v6'],
    book: ['a book', 'M10 14h18a4 4 0 0 1 4 4v36a4 4 0 0 0-4-4H10z M54 14H36a4 4 0 0 0-4 4v36a4 4 0 0 1 4-4h18z'],
    moon: ['a moon', 'M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z'],
    clock: ['a clock', 'M32 10a22 22 0 1 0 0.01 0z M32 18v14l10 6'],
    trophy: ['a trophy', 'M20 10h24v14a12 12 0 0 1-24 0z M20 14h-8a8 8 0 0 0 8 12 M44 14h8a8 8 0 0 1-8 12 M32 36v10 M26 46h12v8H26z M20 54h24'],
    bulb: ['a light bulb', 'M32 8a16 16 0 0 0-10 28c3 3 4 6 4 10h12c0-4 1-7 4-10A16 16 0 0 0 32 8z M26 52h12 M28 58h8'],
    croc: ['a crocodile', 'M6 40c8-8 30-10 52-6l-6 6H6z M12 40v7 M24 40v7 M38 40v7 M46 32a2 2 0 1 0 0.01 0z M16 36l2-3 2 3 M24 35l2-3 2 3'],
    bus: ['a bus', 'M10 12h44v36H10z M10 32h44 M16 18h14v9H16z M34 18h14v9H34z M20 46a4 4 0 1 0 0.01 0z M44 46a4 4 0 1 0 0.01 0z'],
    ballot: ['a ballot box', 'M12 30h40v24H12z M24 30h16 M26 30V12h14v18'],
    hand: ['a raised hand', 'M22 56V32l-6-8a3 3 0 0 1 5-4l5 6V12a3 3 0 0 1 6 0v14V8a3 3 0 0 1 6 0v18V12a3 3 0 0 1 6 0v28c0 10-6 16-14 16z'],
    'finger-mark': ['a finger with an ink mark', 'M26 58V16a6 6 0 0 1 12 0v42 M28 22c2 2 6 2 8 0 M32 30v8'],
    tent: ['a tent', 'M32 10L8 52h48z M32 10v42 M24 52l8-14 8 14'],
    ring: ['a ring', 'M32 26a14 14 0 1 0 0.01 0z M26 26l6-10 6 10'],
    tyre: ['a tyre', 'M32 10a22 22 0 1 0 0.01 0z M32 22a10 10 0 1 0 0.01 0z M32 10v12 M32 42v12 M10 32h12 M42 32h12'],
    kite: ['a kite', 'M32 6l18 22-18 22-18-22z M32 6v44 M14 28h36 M32 50c-4 4 4 6 0 10'],
    pen: ['a pen', 'M44 8l12 12-30 30-14 2 2-14z M38 14l12 12'],
    sack: ['a sack of flour', 'M22 14h20l-4 6c10 4 14 14 14 22 0 8-6 14-20 14S12 50 12 42c0-8 4-18 14-22z M26 14l2-6h8l2 6'],
    lantern: ['a lantern', 'M24 18h16v26H24z M28 12h8v6h-8z M32 4v8 M20 44h24v6H20z M32 26c-3 4-3 8 0 10 3-2 3-6 0-10z'],
    saree: ['a folded saree', 'M10 20h44v10H10z M10 30h44v10H10z M10 40h44v10H10z M10 24h44'],
    flower: ['a flower', 'M32 22a5 5 0 1 0 0.01 0z M32 10a7 7 0 1 0 0.01 0z M44 20a7 7 0 1 0 0.01 0z M40 34a7 7 0 1 0 0.01 0z M24 34a7 7 0 1 0 0.01 0z M20 20a7 7 0 1 0 0.01 0z M32 40v18'],
    ball: ['a cricket ball', 'M32 12a20 20 0 1 0 0.01 0z M14 24c10 8 26 8 36 0 M14 40c10-8 26-8 36 0'],
    bed: ['a bed', 'M8 22v30 M8 40h48v12 M56 40v-6a6 6 0 0 0-6-6H26v12 M12 30h8a4 4 0 0 1 0 8h-8']
  };
  G.TSBANK = { BRANDS: BRANDS, CARDNAME: CARDNAME, FOILS: FOILS, ADS: ADS, SETS: SETS, FILLERS: FILLERS, BLOCKS: BLOCKS, TOOLS: TOOLS, STEPS: STEPS, CASES: CASES, ICONS: ICONS };
})(typeof window !== 'undefined' ? window : globalThis);
