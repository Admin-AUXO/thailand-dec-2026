export type CareIcon = 'sun' | 'drop' | 'bug' | 'bike' | 'food' | 'moon' | 'shield' | 'heart' | 'pill' | 'temple';

export const CARE_INTRO: string =
  'She is capable and has travelled before. This is a quiet checklist for you, so the week runs smoothly and she never has to ask. Anything marked check is unconfirmed: verify it on the day.';

export const CARE_DAYS: { day: string; focus: string; do: string[] }[] = [
  {
    day: 'Sat 5 Dec',
    focus: 'Landing after a long flight',
    do: [
      'She lands about 17:00, which is about 10:00 in London. Her body wants a nap. Aim for bed around 21:30 to 22:30 local, no earlier.',
      'Clean clothes, fresh breath, no smoke on you. At arrivals: roses, cold water, coffee or tea if she wants it, her bag. Ask how the flight was, phone away. Shower and a short rest before any plan.',
      'Let her pick dinner. Chinatown only if she wants it: one or two stalls, main road, back in a Grab.',
      'Dim lights and no screens in the hour before bed. Set the room cool.'
    ]
  },
  {
    day: 'Sun 6 Dec',
    focus: 'Golden Mount at dawn, then the bus',
    do: [
      'Light is her friend this morning: outdoor morning light helps her clock move east. If she woke at 04:00, let her sleep a bit more and go later.',
      'Wat Saket: covered shoulders and knees inside the halls, a light scarf in your bag, shoes off at the top. Go early, before the heat.',
      'Bus about two hours: window seat, water, a light layer for the air-con, plasters if shoes rub.',
      'First scooter ride after check-in: helmet strap checked, closed shoes, trousers or a long skirt, quiet roads.'
    ]
  },
  {
    day: 'Mon 7 Dec',
    focus: 'Sunrise, geared bike, river',
    do: [
      'Sunrise is optional. She may still be on London time and could sleep. Bring breakfast back if she skips it.',
      'Geared bike: she sits behind you with feet on the pegs, hands on your waist or the grab rail. Agree a tap on the shoulder that means slow down.',
      'Stop every 45 to 60 minutes for water and shade. Midday sun on a bike is the hard part, not the distance.',
      'Kayak at sunset: sunscreen on again, repellent on again, camera in the dry bag.'
    ]
  },
  {
    day: 'Tue 8 Dec',
    focus: 'Erawan Falls and the dam',
    do: [
      'Arrive at opening and swim before the crowds. Rent life jackets at the park (about ฿20, check) and wear them.',
      'Grip shoes or water sandals, not flip-flops. Steps and rocks are slippery. Go at her pace and take her side on the wet bits.',
      'Fish nibble your feet in the lower pools. It is harmless. Keep moving and they leave you alone.',
      'Some pools may be closed to swimming (check at the gate). Her cardigan for the dam. Leave by 18:00 and park before dark.'
    ]
  },
  {
    day: 'Wed 9 Dec',
    focus: 'Travel back to Bangkok',
    do: [
      'The longest, tiring day. Seat first, water in reach, a snack she likes, no pressure to talk.',
      'Eat a proper meal before leaving. Do not plan anything big on arrival.',
      'Massage tonight only if she says yes. Ask, do not book.',
      'Early dinner and an early night.'
    ]
  },
  {
    day: 'Thu 10 Dec',
    focus: 'Slow day, then the market',
    do: [
      'Let her pick one thing. Pool, nap, cafe or nothing.',
      'Train Night Market is hot, crowded and loud. Go when it cools, eat what she chooses, leave when she is ready.',
      'Pack her bag with her tonight. Passport, charger, snacks for the flight, two alarms.',
      'Water and an electrolyte sachet before bed.'
    ]
  },
  {
    day: 'Fri 11 Dec',
    focus: 'Early flight home',
    do: [
      'Alarm 03:40, Grab at 04:00, booked the night before. Be ready ten minutes early.',
      'Carry her bag, hand her water, hold the documents. Walk her to departures and stay until she is through.',
      'Her flight is long. Remind her to drink water and walk the aisle. Message her when she should have landed.'
    ]
  }
];

export const CARE_TOPICS: { h: string; icon: CareIcon; t: string[] }[] = [
  {
    h: 'Jet lag, London to Bangkok',
    icon: 'moon',
    t: [
      'Thailand is seven hours ahead. Flying east is the harder direction. Expect a few days of broken sleep.',
      'First evening: stay up until about 21:30 to 22:30 local. Bright light and a short walk help. Avoid a long afternoon nap.',
      'Mornings: get outdoor light soon after she wakes. In the evening keep lights dim and screens low.',
      'On the first day, very early light can nudge the clock the wrong way. If she is awake at 04:00, rest rather than rush out.',
      'Melatonin is prescription-only in both the UK and Thailand. Only if she already has it from her doctor, at local bedtime, low dose. Her call (check).',
      'Short naps under 30 minutes only. Coffee in the morning; a small one at arrival is fine if she asks.'
    ]
  },
  {
    h: 'Sun and heat',
    icon: 'sun',
    t: [
      'December is the cool dry season. Expect about 31 to 33 degrees by day in Bangkok. Kanchanaburi nights are cooler, about 20 degrees.',
      'UV is still very high at midday, typically 7 to 9 in December. Sunscreen SPF 50, reapplied every two hours and after swimming.',
      'Hat, sunglasses and a thin long-sleeved shirt on the bike and at the falls.',
      'Plan the hard things for morning and late afternoon. Rest 12:00 to 15:00 in shade or air-con.',
      'Haze is possible. Air quality is usually worse in the cooler months. Check an AQI app each morning. Keep KN95 masks in the bag if it is over about 100 (check).',
      'Heat signs to watch: headache, dizziness, no sweat, nausea. Shade, cool water, small sips, and stop.'
    ]
  },
  {
    h: 'Erawan and water',
    icon: 'drop',
    t: [
      'Drink before she is thirsty. Aim for a litre every couple of hours when active. Pee should be pale.',
      'An electrolyte sachet once a day in the heat. Royal-D is the common brand at 7-Eleven and pharmacies, about ฿7 to 15 (check price).',
      'Life jackets are widely reported as required at Erawan. Rent at the park, about ฿20 (check).',
      'Rocks are wet and slippery. Water shoes with grip, not flip-flops. No jumping, no diving.',
      'No soap or shampoo, no feeding fish or monkeys, no food on the upper trail. Plastic bottles may be checked.',
      'Some pools can be closed to swimming. Follow the rangers (check).'
    ]
  },
  {
    h: 'Mosquitoes and dengue',
    icon: 'bug',
    t: [
      'Dengue mosquitoes bite in the day, not just at dusk. Repellent in the morning too.',
      'Health agencies recommend 20 percent DEET or more. Soffell sold at 7-Eleven is about 12 to 13 percent DEET, fine for short outings.',
      'Picaridin 20 percent works as well as DEET and is less greasy. Look at Boots or Watsons.',
      'Put sunscreen on first, repellent on top. Reapply every four to six hours or after sweating or swimming.',
      'Evening by the river: long trousers and a light shirt. Check the room for gaps and use the fan or aircon.',
      'Fever with severe headache, pain behind the eyes, or a rash: see a doctor. Do not take ibuprofen or aspirin, ask a doctor first (check).'
    ]
  },
  {
    h: 'Street food and stomach',
    icon: 'food',
    t: [
      'Pick busy stalls with a queue and high turnover. Food cooked to order and served steaming.',
      'Be wary of raw vegetables, cut fruit left out in the heat, ice of unknown origin and anything sitting for hours.',
      'Sealed bottled water only. Wash or gel hands before eating.',
      'Her order card in the app covers diet and allergies. Show the Thai card at every new stall.',
      'Start gently on the first two days. Build up spice and variety.',
      'If her stomach goes: small sips of ORS, plain rice soup, rest. Her call on any medicine.',
      'See a doctor if: blood in stool, fever, severe pain, signs of dehydration, or no improvement after about 48 hours.'
    ]
  },
  {
    h: 'Pillion and the bike',
    icon: 'bike',
    t: [
      'Helmets are legal requirements for rider and pillion. Fines were reported to rise in 2025, up to ฿2,000 each (check). Use a proper certified helmet with a fastened strap.',
      'Closed shoes and covered legs. Gravel rash is nicknamed the Thai tattoo.',
      'The exhaust is on the right of most bikes. Mount from the left. Keep her right leg away from the pipe, and never touch it after a ride.',
      'She holds your waist or the grab rail, sits close, feet on the pegs, knees in. Lean with the bike in turns, do not lean the other way.',
      'Agree signals before you start: a tap means slow down, two taps means stop.',
      'Ride slower than alone. No overtaking at speed, no riding in the dark, no alcohol before riding.',
      'Licence and insurance: the UK FCDO advises a valid licence plus a 1968 IDP with the motorcycle category. Without it insurance can be void. Check both of yours, and that her policy covers pillion.'
    ]
  },
  {
    h: 'Temples and clothing',
    icon: 'temple',
    t: [
      'Grand Palace and Wat Phra Kaew are strictest: shoulders and knees covered. Leggings do not count. No tank tops, shorts or ripped jeans.',
      'Wat Saket is more relaxed on the climb. Cover shoulders and knees in the halls. Shoes off in shrine rooms.',
      'A light scarf or sarong in the bag solves most problems. Rental sarongs are around the gates with a small deposit, about ฿50 to 100 (check).',
      'Slip-on shoes make shoe-off stops easier.',
      'Do not point feet at Buddha images. Do not touch monks. Step over thresholds, not on them.',
      'Opening hours change for royal events (check on the day).'
    ]
  },
  {
    h: 'Her needs and pacing',
    icon: 'heart',
    t: [
      'Sleep is the main thing. Protect it more than any plan.',
      'Pace the day: one big thing, one small thing, one hour of nothing. Cut the plan before the rest.',
      'Ask once, early, if she has what she needs for her period or any regular medicine. Then leave it.',
      'Pads are easy: Sofy and Laurier at every 7-Eleven. Tampons are less reliable at 7-Eleven (check). Boots and Watsons stock them, about ฿120 to 180 for 16 to 20.',
      'Her usual pain relief is best brought from home. If needed, a pharmacist can advise.',
      'Keep a clean, cool place to sit for a few minutes every couple of hours. Toilets in Thailand often lack paper and soap, so carry tissues and gel.',
      'Check in with a plain question: hot, hungry, tired or fine. Then accept the answer.'
    ]
  },
  {
    h: 'Night, phone and insurance',
    icon: 'shield',
    t: [
      'Bangkok is generally manageable at night. Stay on the main road in Yaowarat. Avoid unlit side sois after midnight.',
      'Use Grab, not street taxis, at night. Book from inside, check the plate, sit in the back. If a taxi refuses the meter, get out.',
      'Do not hail motorbike taxis alone after dark. Watch drinks being poured.',
      'Share live location both ways on WhatsApp or Google Maps. Use Grab Share My Trip. Agree it as a default for both of you, so it reads as normal.',
      'She needs data. AIS or True tourist SIM at the airport needs passport and a face check, about ฿499 for 8 days (check). Or a UK eSIM bought before she flies.',
      'Save the hotel address in Thai and English on both phones. Power bank charged.',
      'Travel insurance: she should have her own policy with medical cover. Check it covers motorbike pillion and activities (check).'
    ]
  },
  {
    h: 'Pharmacy and when to see a doctor',
    icon: 'pill',
    t: [
      'Pharmacies and Boots and Watsons are everywhere and the pharmacists usually speak enough English.',
      'Loperamide (Imodium) is sold over the counter. It is for after cramps start, not for blood or fever. Not alone if she has a fever (check with a pharmacist).',
      'ORS first, always. Charcoal tablets are sold as Carbon, availability and use vary (check).',
      'Do not hand out medicines she did not choose. Offer, show the box, let her decide.',
      'Go to a hospital for: high fever, blood, severe pain, persistent vomiting, a bad fall, a deep cut, or any head knock.',
      'Burns from the exhaust: cool running water for 20 minutes, cover, and see a clinic if large or blistered.'
    ]
  }
];

export const CARE_KIT: { item: string; where: string; price: string }[] = [
  { item: 'Electrolyte sachets (Royal-D or ORS)', where: '7-Eleven, pharmacies', price: 'about ฿7 to 15 each' },
  { item: 'Sealed water, 1.5 L', where: '7-Eleven', price: 'about ฿10 to 15' },
  { item: 'Sunscreen SPF 50', where: 'Boots, Watsons', price: 'check, about ฿250 to 500' },
  { item: 'Repellent 20 percent DEET or picaridin', where: 'Boots, Watsons', price: 'check, about ฿150 to 300' },
  { item: 'Soffell spray (lower DEET, for short outings)', where: '7-Eleven', price: 'about ฿45 to 89' },
  { item: 'Hand gel and tissues', where: '7-Eleven', price: 'about ฿30 to 60' },
  { item: 'Plasters and blister pads', where: '7-Eleven, Boots', price: 'about ฿30 to 100' },
  { item: 'Pads', where: '7-Eleven (Sofy, Laurier)', price: 'check, about ฿40 to 100' },
  { item: 'Tampons', where: 'Boots, Watsons, bigger malls', price: 'about ฿120 to 180 per box' },
  { item: 'Loperamide', where: 'Pharmacy', price: 'check, about ฿20 to 60' },
  { item: 'Water shoes with grip', where: 'Bring from home or a night market', price: 'check, about ฿150 to 400' },
  { item: 'Thin scarf or sarong', where: 'Night market, Pak Khlong Talat', price: 'about ฿100 to 200 (check)' },
  { item: 'Power bank and charging cable', where: 'Bring from home', price: 'already owned' },
  { item: 'KN95 masks', where: 'Bring or any pharmacy', price: 'check, about ฿20 to 50' }
];

export const CARE_SOS: { label: string; value: string; note?: string }[] = [
  { label: 'Ambulance', value: '1669', note: 'Free, answered in Thai. Give a landmark and share your pin.' },
  { label: 'Tourist Police', value: '1155', note: '24 hours, English-speaking officers. Crime, scams, disputes.' },
  { label: 'Police', value: '191', note: 'Thai-language emergency line.' },
  { label: 'Fire and rescue', value: '199' },
  { label: 'Highway Police', value: '1193', note: 'Road accidents on main roads.' },
  { label: 'Bumrungrad International, Bangkok', value: '+66 2066 8888', note: '24-hour call centre. Emergency ambulance +66 2066 8889. Check.' },
  { label: 'Samitivej Sukhumvit, Bangkok', value: '+66 2 022 2222', note: 'Main line. Check before relying on it.' },
  { label: 'BNH Hospital, Silom', value: '+66 2 632 1000', note: 'Emergency and ambulance. Check.' },
  { label: 'Bangkok Hospital', value: 'check', note: 'Sources conflict on the main number. Confirm on the hospital site.' },
  { label: 'Thanakarn Hospital, Kanchanaburi', value: '+66 34 622 366', note: 'Mueang Kanchanaburi. Reported 24 hours. The number is from directories, so call to confirm (check).' },
  { label: 'UK embassy Bangkok', value: 'check', note: 'Save the current number from gov.uk before the trip.' },
  { label: 'Travel insurer helpline', value: 'check', note: 'Add her policy number and 24-hour assistance line.' }
];

export const CARE_DONT: string[] = [
  'Meet her smelling of smoke. Shower, change and use mints first.',
  'Over-plan. If she is tired, cut the plan, not the rest.',
  'Push on when she goes quiet or slows. Stop first, then ask.',
  'Ride fast, ride in the dark, or ride after a drink.',
  'Make decisions for her. Offer, explain, and let her choose.',
  'Fuss in public or turn every small ache into a drama.',
  'Skip the first-day basics: water, food, a bed, and a normal bedtime.'
];
