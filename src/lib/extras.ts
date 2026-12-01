export type Price = [string, string, string, boolean?];
export const PRICES: { g: string; rows: Price[] }[] = [
  { g: 'Getting around', rows: [
    ['Grab, airport to Chinatown', '300–550', '+ about ฿75 tolls; ฿500–700 at 16:00–19:00. Pickup Level 1, Gates 4–7', true],
    ['Metered taxi, airport to city', '350–500', 'Meter + ฿50 airport fee + tolls', true],
    ['Grab, Chinatown to Sai Tai Mai', '250–400', 'Sunday morning, light traffic'],
    ['Grab, Sai Tai Mai to Lat Krabang', '450–750', 'About 45 km; avoid 16:00–19:00'],
    ['Grab, Lat Krabang to BKK at 04:15', '180–300', 'Flat night fares, tolls included'],
    ['MRT ride', '17–45', 'Blue Line is not the ฿20 flat fare'],
    ['Airport Rail Link', '15–45', 'Makkasan to BKK about ฿35'],
    ['Tuk-tuk, short hop', '80–200', 'Agree first; walk away from "tours"']
  ] },
  { g: 'Kanchanaburi and Erawan', rows: [
    ['Scooter, 110–125cc, per day', '200–300', 'Cash deposit ฿1,000–3,000 + passport copy, never the passport', true],
    ['Geared 150–155cc bike, per day', '500–800', 'Few listings; confirm by message'],
    ['Petrol, Gasohol 95, per litre', '36–39', 'Erawan return about ฿100–200'],
    ['Erawan National Park, per person', '300', '+ ฿20 per motorbike. 08:00–16:30, last entry 15:30. Cash', true],
    ['Thailand-Burma Railway Centre', '160', '09:00–16:00', true],
    ['JEATH War Museum', '50', ''],
    ['Golden Mount, Bangkok', '100', 'Recently raised from ฿50']
  ] },
  { g: 'Food and drink', rows: [
    ['Street meal', '50–90', 'One plate or bowl'],
    ['Dinner for two, mid-range', '700–1,500', 'Keeree Tara about ฿800–1,400'],
    ['Train Night Market dish', '50–150', 'Drinks ฿60–100'],
    ['Beer, 7-Eleven 620 ml', '55–70', 'Cans ฿40–50'],
    ['Beer in a bar', '90–150', ''],
    ['Rooftop cocktail, Bangkok', '450–900', 'Dress code at the big ones']
  ] },
  { g: 'Other', rows: [
    ['Thai massage, 1 hour', '250–450', 'Kanchanaburi ฿200–300'],
    ['Tourist SIM or eSIM, 15 days', '299–699', 'eSIM 10 GB about $8–12'],
    ['ATM withdrawal fee', '220', 'Per withdrawal. Choose "without conversion"']
  ] }
];

export const BACKUPS: [string, string, string][] = [
  ['rain', 'Heavy rain in Bangkok', 'Swap Golden Mount for Wat Traimit (Golden Buddha), the covered Yaowarat lanes and a long café stop. Grab between stops.'],
  ['bus', 'The 12:00 bus to Kanchanaburi is missed', 'Government bus 81 from Sai Tai Mai runs about every 30–45 min (2–2.5 h), or a minivan from Mo Chit. Ordinary train from Thonburi about 13:55: slow and cheap, check on the day.'],
  ['bike', 'No bike available', 'Try a second shop the evening before. Fall back to a 125cc scooter, or hire a driver to Erawan for about ฿1,200–1,800.'],
  ['falls', 'Erawan swimming closed or crowded', 'Arrive by 08:15 for quiet lower tiers. Otherwise Huay Mae Khamin falls or Sai Yok Noi.'],
  ['heat', 'Too hot at midday', 'Ride before 11:00 and after 16:00. Put the Railway Centre (air-conditioned) and JEATH at 11:00–13:00, then rest.'],
  ['tummy', 'Upset stomach', 'Rest day: ORS, rice soup (jok), bottled water, no riding. Pharmacy for ORS and charcoal. Hospitals: Paolo Kanchanaburi; Samitivej Srinakarin near Lat Krabang.'],
  ['tired', 'Tired, want a half day', 'Bangkok: flower market and Golden Mount, then rest. Kanchanaburi: the bridge and a café only. Erawan: tiers 1–3 (about 40 min).'],
  ['market', 'Train Night Market rained off', 'Seacon Square next door for food courts, or a mall dinner. Jodd Fairs Ratchada, MRT Thailand Cultural Centre, if you want a market.'],
  ['grab', 'The 04:15 Grab does not come', 'Book at 03:45 and ask the hotel to pre-book a car the night before (about ฿350–450). Else a taxi on the main road. The first train is too late.'],
  ['delay', 'Flight delayed', 'Check the airline app the night before. Stay in the terminal, keep receipts, ask for meal vouchers if over 3 hours.']
];

export const QUOTES: [string, string][] = [
  ['A journey of a thousand li commences with a single step.', 'Lao Tzu'],
  ['We suffer more often in imagination than in reality.', 'Seneca'],
  ['Hold every hour in your grasp.', 'Seneca'],
  ['Heaven is under our feet as well as over our heads.', 'Thoreau, Walden'],
  ['The earth laughs in flowers.', 'Emerson'],
  ['Such as are thy habitual thoughts, such also will be the character of thy mind.', 'Marcus Aurelius'],
  ['All that we are is the result of what we have thought.', 'Dhammapada'],
  ['Health is the greatest of gifts, contentment the greatest of riches.', 'Dhammapada'],
  ['Mai pen rai: never mind, it is nothing.', 'Thai saying'],
  ['Sabai sabai: take it easy, be at ease.', 'Thai saying']
];

export type Seven = [string, string, string, string, number, string, string];
export const SEVEN: { g: string; img: string; rows: Seven[] }[] = [
  { g: 'Breakfast and hot food', img: 'x-toastie', rows: [
    ['Ham and cheese toastie', 'แซนด์วิชแฮมชีส', '29–35', 'pork · milk', 0, 'Hot, filling, no spice', 'H'],
    ['Spinach and cheese toastie', 'แซนด์วิชผักโขมชีส', '29–37', 'veg · milk', 0, 'The vegetarian breakfast', 'H'],
    ['Onsen egg', 'ไข่ออนเซ็น', '13', 'egg', 0, 'Cheap protein in a cup', 'S'],
    ['Pork rice soup (jok) cup', 'โจ๊กหมู', '40', 'pork · egg', 0, 'Gentlest hot meal', 'S'],
    ['Steamed bun', 'ซาลาเปา', '15–25', 'pork or custard', 0, 'Mild snack from the steamer', 'HS'],
    ['Pad see ew ready meal', 'ผัดซีอิ๊วหมู', '45', 'pork · egg · soy', 0, 'Mild microwave dinner', ''],
    ['Basil chicken rice', 'ข้าวกะเพราไก่', '35–50', 'chicken · egg', 3, 'Spicy: his, not hers', '']
  ] },
  { g: 'Drinks and electrolytes', img: 'x-ors', rows: [
    ['Water, 600 ml to 1.5 L', 'น้ำดื่ม', '7–15', '', 0, 'Sealed and safe', 'HS'],
    ['Royal-D electrolyte sachet', 'รอแยล-ดี', '6–8', 'vegan', 0, 'One per 1.5 L of water on riding days', 'H'],
    ['Pocari Sweat', 'โพคารี สเวท', '15–25', 'vegan', 0, 'Ready-mixed electrolytes', 'HS'],
    ['ORS sachet', 'เกลือแร่ ORS', '5–15', 'vegan', 0, 'Proper rehydration, keep two in the bag', 'S'],
    ['Vitamilk soy milk', 'ไวตามิ้ลค์', '15', 'vegan', 0, 'Dairy-free breakfast drink', 'H'],
    ['Meiji milk', 'นมเมจิ', '13–27', 'milk', 0, 'Skip if the stomach is off', '']
  ] },
  { g: 'Fruit and snacks', img: 'x-coconut', rows: [
    ['Cut pineapple or watermelon', 'สับปะรด แตงโม', '27–37', 'vegan', 0, 'Sealed, chilled, ready to eat', 'H'],
    ['Banana', 'กล้วยหอม', '10–15', 'vegan', 0, 'Peel it yourself, easy on the stomach', 'HS'],
    ['Tao Kae Noi seaweed', 'เถ้าแก่น้อย', '10–39', 'vegan-ish', 0, 'Salty: helps replace what you sweat', 'H'],
    ['Corn and coconut takoh', 'ตะโก้', '22', 'veg · coconut', 0, 'Mild Thai sweet', ''],
    ['Boiled egg at the counter', 'ไข่ต้ม', '5', 'egg', 0, 'Two-minute protein', 'S']
  ] }
];

export const TIPS: [string, string][] = [
  ['Water', 'Sealed bottles only. Restaurant tube ice (with a hole) is factory-made and fine; skip loose crushed ice at roadside stalls.'],
  ['Stalls', 'Pick busy ones, food cooked in front of you and served hot. Skip anything left sitting out.'],
  ['Spice', '"Mai phet" (ไม่เผ็ด) not spicy · "phet nit noi" (เผ็ดนิดหน่อย) a little · "mai sai prik" (ไม่ใส่พริก) no chilli.'],
  ['Riding days', 'About 3–4 L a day, roughly 500 ml an hour. One electrolyte per 1.5 L of water. Pale is fine.'],
  ['Fruit', 'Eat what you peel yourself: banana, mango, pomelo, rambutan.'],
  ['Thai tea', 'Very sweet, made with condensed milk. Ask "wan noi" (หวานน้อย) for less sugar; skip it if the stomach is off.'],
  ['Alcohol', 'Never before riding. In the heat, one water for every beer.'],
  ['Vegetarian', 'Yellow flags with red "เจ" (jay): no meat, fish sauce or egg. Say "gin jay" (กินเจ).'],
  ['Upset stomach', 'Rest, ORS, rice soup, bananas. Pharmacy: activated charcoal (ผงถ่าน), loperamide (โลเพอราไมด์) only without fever.'],
  ['See a doctor', 'Fever, blood, vomiting you cannot stop, or still ill after 48 hours.']
];

export type ChainItem = [string, string, string, number, string, string];
export const CHAINS: { n: string; where: string; items: ChainItem[] }[] = [
  { n: "McDonald's", where: 'Kanchanaburi town, Suvarnabhumi airport, everywhere in Bangkok', items: [
    ['Samurai Pork Burger', 'เบอร์เกอร์หมูซามูไร', '120–130', 0, 'pork', 'Thai classic, sweet teriyaki glaze'],
    ['Corn Pie', 'พายข้าวโพด', '35–45', 0, 'veg', 'Sweet corn custard in the fried pie'],
    ['Pineapple Pie', 'พายสับปะรด', '35–45', 0, 'veg', ''],
    ['McJoke rice porridge', 'แมคโจ๊ก', '35', 0, 'pork', 'Breakfast only, gentle on the stomach'],
    ['Patongko', 'ปาท่องโก๋', '15', 0, 'veg', 'Thai fried dough, breakfast']
  ] },
  { n: 'KFC', where: 'Robinson and Lotus Kanchanaburi, PTT on the bypass', items: [
    ['Green curry chicken rice bowl', 'ข้าวไก่แกงเขียวหวาน', '59–79', 1, 'chicken', 'Thai curry on crispy chicken'],
    ['Zabb spicy chicken rice bowl', 'ข้าวไก่แซ่บ', '59–79', 2, 'chicken', 'Isaan-style heat'],
    ['Thai tea with cream', 'ชาไทย', '?', 0, 'milk', '']
  ] },
  { n: 'The Pizza Company / Pizza Hut', where: 'Robinson Kanchanaburi, airport Gates F', items: [
    ['Mango sticky rice dessert', 'ข้าวเหนียวมะม่วง', '?', 0, 'veg', 'Mango is best Mar–Jun']
  ] },
  { n: 'Dairy Queen', where: 'Robinson Kanchanaburi', items: [
    ['Chili cheese dog', 'ฮอทดอกชิลลี่ชีส', '?', 1, 'meat', 'A reviewer favourite']
  ] },
  { n: 'After You', where: 'Bangkok malls', items: [
    ['Shibuya honey toast', 'ชิบูย่าฮันนี่โทสต์', '200–250', 0, 'veg', 'The Thai-born dessert café signature'],
    ['Thai tea kakigori', 'คากิโกริชาไทย', '?', 0, 'milk', 'Shaved ice; flavours rotate']
  ] },
  { n: 'MK Restaurants', where: 'Big C Kanchanaburi, Bangkok malls', items: [
    ['MK suki set', 'สุกี้เอ็มเค', '300–500 pp', 1, 'mixed', 'Thai hotpot: easy, mild, for sharing'],
    ['MK roast duck', 'เป็ดย่างเอ็มเค', '?', 0, 'duck', 'The famous side']
  ] },
  { n: 'Café Amazon', where: 'Every PTT station on the road, incl. Tha Thung Na', items: [
    ['Iced Thai tea', 'ชาไทยเย็น', '50–80', 0, 'milk', 'Ask "wan noi" for less sweet'],
    ['Iced Amazon latte', 'ลาเต้เย็น', '50–80', 0, 'milk', 'The road-trip coffee stop']
  ] },
  { n: 'Starbucks', where: 'TMK Park Kanchanaburi, airport', items: [
    ['Thai-only seasonal drink', 'เครื่องดื่มตามฤดูกาล', '100–195', 0, 'milk', 'Ask what is Thailand-only this month']
  ] }
];
