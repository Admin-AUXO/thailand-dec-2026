const pa = { hours: 'Closes 18:00', price: 'About ฿150-300 for two', get: 'Jungle curry (gaeng pa) and fried river fish', how: 'On route 3199, about halfway from town to Erawan' };
const rv = { hours: 'Closes 20:00', price: 'About ฿200-400 for two', get: 'Jungle curry (gaeng pa) and river fish, river view', how: 'About 2 km from S-Cape, on the road to Erawan' };
const sit = { hours: 'Daily about 08:00-17:00', price: 'About ฿150-300 for two', get: 'Coffee in the 1920 heritage house', how: 'Under 1 km from WesTory' };
const sky = { hours: 'Listings vary, 09:00-17:00 to 19:00; check at the gate', price: 'About ฿60 with shoe covers', get: 'Glass walkway over the river meeting; sunset view', how: 'Under 1 km from WesTory, walk or Grab' };
const dam = { hours: 'Listed 06:00-18:00; sunset 17:52, arrive by 17:15', price: 'Free', get: 'Sunset over the reservoir', how: 'About 3 km north of the Erawan entrance' };
const rail = { hours: 'Daily 09:00-16:00', price: '฿160 adult', get: 'Allow about 1 h; tea or coffee included upstairs', how: 'Opposite the War Cemetery, about 1 km from WesTory' };
const zab = { hours: 'Daily 11:30-22:00; some listings say closed Thursday', price: 'Mains from about ฿60', get: 'Papaya salad, crispy morning glory, crab fried rice', how: 'About 1 km from WesTory' };
const varv = { hours: 'Daily 11:00-24:00; kitchen 11:30-21:30', price: 'Mains from about ฿100', get: 'Pasta and salads in the garden; live music in the evening', how: 'On Lat Krabang Rd, inside Zebra Outlet' };
const tnm = { hours: 'Thu-Sun about 17:00-24:00; best after 19:00', price: 'Free entry', get: 'Vintage stalls, street food and live music', how: 'MRT Yellow Line Suan Luang Rama IX, exit 1' };

export const PLACEINFO_B: Record<string, { hours?: string; price?: string; get?: string; how?: string }> = {
  'PTT + 7-Eleven Tha Thung Na (13222)': { how: 'Main fuel stop on route 3199, halfway to Erawan' },
  'Pa Paen jungle food': pa,
  'Pak Khlong Talat flower market': { hours: 'Open 24 h; wholesale busiest 02:00-06:00', price: 'Free to walk', get: 'Garlands and cut flowers; go early for the best light', how: 'MRT Sanam Chai, then a short walk' },
  'RaftDara Cafe': { hours: '08:30-16:30, closed Tuesday', price: 'About ฿100-200', get: 'Riverside coffee by the water', how: 'Just over 1 km from S-Cape' },
  'Railway Centre': rail,
  'River Vibe rooftop': { hours: 'Listings differ; evenings about 17:00-23:00', price: 'Beer ฿120-220, cocktails ฿150-300', get: 'Sunset drink over the river bend; 8th floor, stairs', how: 'MRT Wat Mangkon, then 10-15 min walk through Talat Noi' },
  'River View jungle curry': rv,
  'River View, jungle curry': rv,
  'S-Cape@Rim Khwae': { how: 'Riverside, about 3 km before the Erawan park junction' },
  'Sampeng Market': { hours: 'Daily about 08:00-17:00; shops close from 16:00', price: 'Free entry; goods from about ฿10', get: 'Cheap clothes and trinkets along Soi Wanit 1; go in the morning', how: 'MRT Wat Mangkon, about 10 min walk' },
  'Sittisang Cafe': sit,
  'Sittisang Café, 1920 house': sit,
  'Skywalk': sky,
  'Skywalk Kanchanaburi': sky,
  'Southern Bus Terminal Sai Tai Mai': { hours: 'Kanchanaburi buses about every 15 min, 05:00-22:30', price: 'Bus ฿110-150 to Kanchanaburi', get: 'Bus or minivan to Kanchanaburi, 2.5-3 h', how: 'Grab from the old town about 25-50 min' },
  'Srinakarind Dam sunset': dam,
  'Srinakarind Dam viewpoint': dam,
  'Stash BKK On Nut': { hours: 'Open 24 h', how: 'BTS On Nut exit 3, about 200 m' },
  'Suthat Pharmacy': { hours: 'To 21:30', how: 'Thetsaban Bamrung Rd, about 1 km from WesTory' },
  'Suvarnabhumi Airport': { hours: 'Open 24 h', price: 'Airport Rail Link ฿45 to Phaya Thai', how: 'Airport Rail Link, about 30 min, trains 05:30 to midnight' },
  'The Paseo Lat Krabang': { hours: 'Daily 10:00-21:00; some listings say 22:00', get: 'Mall with an evening street-food market outside' },
  'The bridge': { price: 'Free', get: 'Walk the span at sunrise (06:35), quiet and misty; lit at night', how: 'About 3 km from WesTory, short Grab' },
  'Thailand-Burma Railway Centre': rail,
  'Train Night Market': tnm,
  'Train Night Market Srinakarin': tnm,
  'Varvana Cafe': varv,
  'Varvana Cafe & Bar': varv,
  'War Cemetery': { hours: 'Daily, daylight hours', price: 'Free', get: 'Quiet walk among the graves; pair with the Railway Centre', how: 'Opposite the Railway Centre, about 1 km from WesTory' },
  'Wat Saket Golden Mount': { hours: 'Daily 07:00-19:00, last entry 18:30', price: '฿100, cash', get: 'About 320 steps to the city view; cover shoulders and knees' },
  'Wat Tham Khao Pun': { hours: 'Listings differ, about 09:00-18:00; go before 17:00', price: '฿30 cave entry', get: 'Lit cave shrines; boat from the bridge is an option', how: 'About 6 km south of town, short ride' },
  'WesTory Poshtel': { how: 'About 1 km from the Railway Centre and War Cemetery' },
  'Yadee Pharmacy Erawan': { hours: 'To 21:00', how: 'At the Erawan park junction' },
  'Zab Zab': zab,
  'Zab Zab lunch': zab,
};
