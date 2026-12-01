export type ShopStop = {
  day: string;
  name: string;
  area: string;
  kind: 'market' | 'mall' | 'store' | 'chain';
  hours: string;
  what: string;
  tip: string;
  q: string;
  who: 'both' | 'solo';
};

export type ShopBuy = {
  item: string;
  why: string;
  where: string;
  price: string;
  tag: 'gift' | 'skin' | 'food' | 'home' | 'wear';
};

export const SHOP_INTRO: string =
  'We are not here to shop, so this is a short list of things that are good value and that we would actually use. Every stop sits on a day we are already near it, and prices are in baht.';

export const SHOP_STOPS: ShopStop[] = [
  {
    day: 'Sat 5',
    name: 'Sampeng Lane (Soi Wanit 1)',
    area: 'Chinatown',
    kind: 'market',
    hours: 'About 08:00–17:00, busiest before 11:00',
    what: 'Cheap linen-feel shirts, hats, hair clips, ribbons and packaging. Wholesale lane, so many stalls sell in packs.',
    tip: 'Closes by late afternoon, so go before the loft check-in rush or skip it. Bargain here, politely. Carry ฿20, ฿50 and ฿100 notes.',
    q: 'Sampeng Lane Soi Wanit 1 Bangkok',
    who: 'solo'
  },
  {
    day: 'Sat 5',
    name: 'ICONSIAM, SookSiam and ICONCRAFT',
    area: 'Khlong San, across the river',
    kind: 'mall',
    hours: '10:00–22:00 daily',
    what: 'Fixed-price shopping. SookSiam (ground floor) has regional food, herbal products and textiles. ICONCRAFT (floors 4–5) has Thai ceramics, silk, jewellery and homeware.',
    tip: 'Best single stop for gifts that look designed, not touristy. Free shuttle boat from Central Pier. Peak crowds 17:00–20:00, so go early or after dinner. VAT refund counts here.',
    q: 'ICONSIAM Bangkok',
    who: 'solo'
  },
  {
    day: 'Sat 5',
    name: 'Lotus\'s go fresh, Chinatown',
    area: 'Mangkon Rd',
    kind: 'chain',
    hours: 'To about 22:00 (check)',
    what: 'Herbal inhalers, water, electrolytes, nuts and snacks for the bus and the bike days.',
    tip: 'Hong Thai and Poy-Sian inhalers cost ฿20–35. Buy six now and the gifts are done.',
    q: 'Lotus\'s go fresh Mangkon Road Bangkok',
    who: 'both'
  },
  {
    day: 'Sun 6',
    name: 'Pak Khlong Talat flower market',
    area: 'Near MRT Sanam Chai',
    kind: 'market',
    hours: 'Open around the clock; liveliest early morning',
    what: 'Garlands, orchids, cut flowers and the flower-sellers themselves. Retail stalls sell a few stems for ฿60–80.',
    tip: 'Buy a few stems, not a bunch, since we are on a bus by midday. Cut flowers will not clear most customs, so these are for the day only.',
    q: 'Pak Khlong Talat flower market Bangkok',
    who: 'both'
  },
  {
    day: 'Sun 6–Tue 8',
    name: 'JJ Night Market',
    area: 'Kanchanaburi town, near the railway station',
    kind: 'market',
    hours: 'About 17:00–22:00 (sources differ, check)',
    what: 'Cheap tees, a bucket hat for the bike days, snacks and street food. Mostly a local market, not a craft market.',
    tip: 'Bargain lightly on clothes. The Walking Street is Saturday only (check), so it falls outside our days.',
    q: 'JJ Night Market Kanchanaburi',
    who: 'both'
  },
  {
    day: 'Mon 7',
    name: 'Kaew Boutique and local sweet shops',
    area: 'Kanchanaburi town',
    kind: 'store',
    hours: 'Daytime; check on Maps',
    what: 'Thong muan sod (coconut wafers), tamarind sweets, banana chips and glass noodles. Easy one-stop souvenir shop with a café.',
    tip: 'Sweets are light and fixed price. Buy them on the last Kanchanaburi day so they stay fresh.',
    q: 'Kaew Boutique Kanchanaburi',
    who: 'both'
  },
  {
    day: 'Wed 9',
    name: 'Mega Bangna',
    area: 'Bang Phli, near Suvarnabhumi',
    kind: 'mall',
    hours: '10:00–22:00 daily',
    what: 'Big air-conditioned mall with IKEA, Big C Extra, Uniqlo and Thai brands. Fixed prices and try-on rooms.',
    tip: 'Good rainy-day or last-clothes stop. Free shuttle from Udom Suk, but a Grab from our base is simpler.',
    q: 'Mega Bangna Samut Prakan',
    who: 'both'
  },
  {
    day: 'Thu 10',
    name: 'Train Night Market Srinakarin',
    area: 'Srinakarin Soi 51, behind Seacon Square',
    kind: 'market',
    hours: 'Thu–Sun, about 17:00–midnight; best after 19:00',
    what: 'Vintage finds, secondhand jackets, small crafts, cheap accessories and a large food area.',
    tip: 'Not every stall opens on Thursday; the full market is Fri–Sun. Free entry. Bargain on vintage, not on food. MRT Suan Luang Rama IX, exit 1.',
    q: 'Train Night Market Srinakarin',
    who: 'both'
  },
  {
    day: 'Fri 11–Tue 15',
    name: 'Big C Hua Mak',
    area: '320 m from The Quarter',
    kind: 'chain',
    hours: 'Daily, check hours on Maps',
    what: 'The main gift run: dried mango, Thai tea mix, snacks, inhalers, Mistine, Srichand and Watsons or Boots offers.',
    tip: 'Supermarket prices are about half airport prices. Do this on the second to last day so nothing gets crushed.',
    q: 'Big C Hua Mak Bangkok',
    who: 'solo'
  },
  {
    day: 'Sat 12',
    name: 'Chatuchak Weekend Market',
    area: 'MRT Kamphaeng Phet, Chatuchak',
    kind: 'market',
    hours: 'Sat–Sun 09:00–18:00; best 09:00–11:00',
    what: 'Home goods, ceramics, linen clothes, plants, prints and secondhand clothes across about 27 sections.',
    tip: 'Go early to beat the heat. Cash and small notes. Dresses and linen trousers often run ฿150–300. Friday evening hours are wholesale only (check).',
    q: 'Chatuchak Weekend Market Bangkok',
    who: 'solo'
  },
  {
    day: 'Sun 13',
    name: 'Jim Thompson Factory Outlet, Sukhumvit 93',
    area: 'BTS Bang Chak, exit 5',
    kind: 'store',
    hours: 'About 09:00–18:00 (sources differ, check)',
    what: 'Silk and cotton by the metre, scarves, cushion covers and home textiles at reduced prices, often last-season stock.',
    tip: 'Best for fabric, scarves and cushion covers. Women\'s clothing sizes run XS and S. Take the passport for the VAT refund.',
    q: 'Jim Thompson Factory Outlet Sukhumvit 93 Bangkok',
    who: 'solo'
  },
  {
    day: 'Mon 14 or Tue 15',
    name: 'Central Embassy and Siam Discovery',
    area: 'BTS Phloen Chit and Siam',
    kind: 'mall',
    hours: '10:00–22:00 daily',
    what: 'Thai design in one place: SIWILAI and Open House at Central Embassy, Absolute Siam at Siam Discovery.',
    tip: 'Window shop for ideas, buy one good thing. Prices are fixed. Avoid the Sanam Luang side of town from Mon 14.',
    q: 'Central Embassy Bangkok',
    who: 'solo'
  }
];

export const SHOP_BUYS: ShopBuy[] = [
  {
    item: 'Herbal inhalers (Hong Thai, Poy-Sian)',
    why: 'Light, cheap and useful on the bike and the plane.',
    where: 'Any 7-Eleven, Lotus\'s, Big C',
    price: '฿20–35 each',
    tag: 'gift'
  },
  {
    item: 'Naraya fabric pouches and bags',
    why: 'Light cotton and silk-look prints. Good small gifts.',
    where: 'Naraya shops in malls; check the Siam Square or Siam Paragon branch',
    price: '฿60–370 for pouches; bags from about ฿590',
    tag: 'gift'
  },
  {
    item: 'Jim Thompson silk scarf or cushion cover',
    why: 'Real Thai silk, and the outlet is cheaper than the mall shops.',
    where: 'Factory Outlet Sukhumvit 93',
    price: 'Check on the day; discounts vary widely',
    tag: 'home'
  },
  {
    item: 'ICONCRAFT ceramics or woven homeware',
    why: 'Modern Thai craft that does not look like a souvenir.',
    where: 'ICONSIAM floors 4–5 and SookSiam',
    price: 'Check in store',
    tag: 'home'
  },
  {
    item: 'Mistine Aqua Base sunscreen SPF50+',
    why: 'Light, non-greasy and widely used in Thailand.',
    where: 'Watsons, Boots, 7-Eleven (mini sizes)',
    price: 'About ฿80–300 (check shelf price)',
    tag: 'skin'
  },
  {
    item: 'Srichand translucent powder',
    why: 'A Thai classic, oil-control and light on the skin.',
    where: 'Watsons, Boots, Big C',
    price: 'About ฿60–900 depending on size and range',
    tag: 'skin'
  },
  {
    item: 'Snail White creams and essences',
    why: 'Best-known Thai skincare brand. Often on buy-one-get-one.',
    where: 'Watsons, Boots',
    price: 'About ฿900–1,200 (check)',
    tag: 'skin'
  },
  {
    item: 'Thann, Harnn or Panpuri body and bath products',
    why: 'Quiet packaging and good scents; nicer gifts than airport spa sets.',
    where: 'Malls, ICONSIAM, Central Embassy; Karmakamet on Soi Metheenivet for scents (check)',
    price: 'Check in store',
    tag: 'gift'
  },
  {
    item: 'Tiger Balm, Siang Pure oil, Ya Dom',
    why: 'Cheap pain and cold remedies. Multipacks cost less each.',
    where: 'Pharmacies, Big C, 7-Eleven',
    price: '฿20–150',
    tag: 'gift'
  },
  {
    item: 'ChaTraMue Thai tea mix',
    why: 'The orange Thai iced tea at home, no tourist premium.',
    where: 'Big C, Lotus\'s',
    price: 'About ฿90–150 per 400 g',
    tag: 'food'
  },
  {
    item: 'Dried mango (soft, no sugar added)',
    why: 'The easiest food gift to carry. Check the date.',
    where: 'Big C Hua Mak, not the airport',
    price: '฿70–150 per 200–500 g',
    tag: 'food'
  },
  {
    item: 'Thong muan sod and tamarind sweets',
    why: 'Kanchanaburi specialities, not found in Bangkok malls.',
    where: 'Kaew Boutique and sweet shops in Kanchanaburi',
    price: 'Check on the day',
    tag: 'food'
  },
  {
    item: 'Nam prik and curry pastes, sealed',
    why: 'Real Thai flavour for cooking at home. Sealed jars only.',
    where: 'Big C, Lotus\'s, Kanchanaburi shops',
    price: '฿20–120',
    tag: 'food'
  },
  {
    item: 'Tao Kae Noi seaweed and fruit chips',
    why: 'Light, cheap and easy to hand out.',
    where: '7-Eleven, Big C',
    price: '฿10–120',
    tag: 'food'
  },
  {
    item: 'Linen shirts and AIRism tees at Uniqlo Thailand',
    why: 'Fixed prices, try-on rooms and the same quality as at home.',
    where: 'ICONSIAM, Mega Bangna, Siam',
    price: 'Linen shirts about ฿990–1,290, tees about ฿390 (check)',
    tag: 'wear'
  },
  {
    item: 'Linen trousers and dresses at Chatuchak',
    why: 'Cheap and cool, and the cut suits the heat.',
    where: 'Chatuchak, clothes sections',
    price: 'About ฿150–300',
    tag: 'wear'
  },
  {
    item: 'Bucket hat and cotton tees',
    why: 'Sun cover for the bike days at a throwaway price.',
    where: 'JJ Night Market, Sampeng Lane',
    price: '฿100–250',
    tag: 'wear'
  },
  {
    item: 'Fresh flowers from Pak Khlong Talat',
    why: 'A cheap, lovely start to the Sunday.',
    where: 'Retail stalls at the flower market',
    price: '฿60–80 for a few stems',
    tag: 'gift'
  }
];

export const SHOP_RULES: { h: string; t: string }[] = [
  {
    h: 'Bargaining',
    t: 'Only at markets and street stalls, never in malls, 7-Eleven or chains. Start about a third below the first price and smile. Ask "lot noi dai mai?" (a little less?). Buying two or three items together gets a better price. Walking away politely is the strongest move.'
  },
  {
    h: 'VAT refund',
    t: 'Seven per cent, claimed at shops with the "VAT Refund for Tourists" sign. Spend at least ฿2,000 in one shop on one day and ask for the P.P.10 form with your passport. Some guides add a ฿5,000 total, so check at the shop. After fees you get back roughly 4–6 per cent. Keep the goods in your hand luggage to show customs, and arrive at the airport early. It is only worth the queue on a big purchase.'
  },
  {
    h: 'Cash and cards',
    t: 'Malls and chains take cards. Markets want cash, and small notes help, as ฿1,000 notes are hard to change. The ATM fee is about ฿220 a withdrawal, so take out larger amounts less often.'
  },
  {
    h: 'Sizes',
    t: 'Thai sizes run one to two sizes smaller than UK and Indian sizes, and many market stalls sell one free size only. Use the centimetre chart, not the letter, and try on in the mall. Jim Thompson ready-to-wear mostly comes in XS and S.'
  },
  {
    h: 'Scams',
    t: 'If a stranger says a temple is closed and offers a ฿20 tuk-tuk tour, walk on. These tours end at gem or tailor shops. There are no government gem sales. Never buy unset gems to resell. Say "no shop" and agree the price before you sit in a tuk-tuk. Tourist Police is 1155.'
  },
  {
    h: 'Vapes and cannabis',
    t: 'Do not carry a vape or heated-tobacco device into or out of Thailand, as it is banned and treated as smuggling. Cannabis cannot leave the country at all. Check every bag and pocket before the airport.'
  },
  {
    h: 'Carry limits: UK (her flight, 11 Dec)',
    t: 'Arriving by air from outside the EU: £390 of goods before duty and VAT. Alcohol: 4 litres of spirits or 9 litres of sparkling or fortified wine, plus 18 litres of still wine and 42 litres of beer. Tobacco: 200 cigarettes. If one item costs more than the limit, duty applies on its full value. Check gov.uk before flying.'
  },
  {
    h: 'Carry limits: India (Ajay, 16 Dec)',
    t: 'Alcohol up to 2 litres and cigarettes up to 100 are duty free inside the general allowance. The general allowance is ₹50,000 on older pages and ₹75,000 on newer ones after the 2026 rule change, so check the customs site before flying. Dried fruit and sealed snacks are fine.'
  },
  {
    h: 'Packing and buying order',
    t: 'Buy fragile and heavy things last, at Big C on the second to last day. Pack liquids over 100 ml in the checked bag. Take one empty foldable bag. Skip airport shops, which cost about double.'
  }
];

export const SHOP_SKIP: string[] = [
  'Unset gems, jewellery and "government sale" shops, whoever offers the ride',
  'Tailor-made suits or silk from a tuk-tuk driver\'s recommendation',
  'Fake designer bags and watches, which risk seizure and are poor quality',
  'Airport shop snacks, dried fruit and cosmetics at about double the supermarket price',
  'Elephant-print trousers and souvenir T-shirts with slogans',
  'Herbal creams or supplements with big health claims from tourist-area pharmacies'
];
