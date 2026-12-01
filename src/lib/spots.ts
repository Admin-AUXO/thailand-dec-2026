export type Spot = { re: RegExp; img: string[]; spot?: string; tip?: string };

export const SPOTS: Spot[] = [
  { re: /drop-off at departures|at departures|flight home|to suvarnabhumi|airport$/i, img: ['s-departures'], spot: 'Departures is level 4. Find your airline on the boards over rows A to W.', tip: 'Fill water after security, not before. Keep the passport and boarding pass in one pocket.' },
  { re: /land at suvarnabhumi|lands|you land|at suvarnabhumi|at the airport/i, img: ['s-grab-pickup', 's-departures'], spot: 'Grab and Bolt pick up on level 1, gates 4–7. Follow the "Public Taxi / Ride" signs down from arrivals on level 2.', tip: 'Buy the SIM before the exit doors. Use the ATM in arrivals only if you need cash now: every Thai ATM charges ฿220.' },
  { re: /\bARL\b|airport rail/i, img: ['s-arl'], spot: 'Airport Rail Link is the basement level B at Suvarnabhumi. Red and white trains, token machines take coins and notes.', tip: 'Keep the round token: you drop it in the gate to exit.' },
  { re: /\bMRT\b|metro to/i, img: ['s-mrt'], spot: 'Blue "M" sign at street level.', tip: 'Tap a contactless Visa or Mastercard at the gate. No food or drink on board.' },
  { re: /\bBTS\b/i, img: ['s-bts'], spot: 'Elevated stations with green signs. Stairs go up from the street.', tip: 'Tap a contactless card. Rush hour is 07:30–09:00 and 17:00–19:00.' },
  { re: /GO Family bus|bus to Kanchanaburi/i, img: ['s-sai-tai-mai', 's-kan-bus'], spot: 'Show the booking on your phone at the GO Family counter.', tip: 'Sit on the left for shade on the way out. Use the toilet before boarding: the trip is about 2 h 30 with one stop.' },
  { re: /Kanchanaburi Express|bus to Bangkok Southern|Sai Tai Mai/i, img: ['s-kan-bus', 's-sai-tai-mai'], spot: 'Kanchanaburi bus station is in the town centre. Buy the ticket at the window.', tip: 'About ฿110–170, 2 h to 2 h 20. Grab from Sai Tai Mai: walk out to the main road for an easier pickup.' },
  { re: /OK Bike|scooter|swap bikes|return the bike/i, img: ['s-okbike', 'w-moto-1'], spot: 'Use the Maps pin for OK Bike. Rental bikes line the pavement out front.', tip: 'Photograph every scratch before you ride off. Ask for two helmets with visors and check the brakes and tyres.' },
  { re: /ride|3199|sunrise ride|night ride/i, img: ['w-moto-1'], spot: 'Fuel in town and again at Tha Thung Na. 7-Elevens thin out after that.', tip: 'Drive on the left. Keep to 60–70 km/h, watch for dogs and gravel on bends, and use lights at dusk.' },
  { re: /tuk-tuk|Moto to/i, img: ['s-tuktuk', 'tuk-tuk'], spot: 'Tuk-tuks wait at junctions and outside temples.', tip: 'Agree the price before you get in. Short hops in the old town run about ฿100–150.' },
  { re: /\bGrab\b|Bolt/i, img: ['s-grab-pickup'], spot: 'Check the plate number in the app before you get in.', tip: 'Set the pickup on the main road side of a soi. The app shows the fare up front, tolls are extra.' },
  { re: /check in at WesTory|WesTory/i, img: ['w-westory-1', 'w-westory-2'], tip: 'Ask for a quiet room on the upper floor. Bags can stay at reception before check-in.' },
  { re: /S-Cape|river house|from the deck|from the stay/i, img: ['scape-rafts-mountain', 'scape-rafts-close', 'scape-balcony-tub'], tip: 'Mosquito spray at dusk. The river current is strong, so swim only where staff say.' },
  { re: /loft/i, img: ['loft-3', 'loft-5'], tip: 'Self check-in: the code arrives in Airbnb messages on the day. Keep it offline as a screenshot.' },
  { re: /Golden Mount|Wat Saket/i, img: ['s-wat-saket', 'golden-mount', 'w-goldenmount-1'], spot: 'Entrance on Boriphat Road. The gold chedi on the hill is visible from the street.', tip: '฿100 each. 344 steps, shaded most of the way. Shoulders and knees covered.' },
  { re: /Giant Swing/i, img: ['s-giant-swing'], spot: 'Two tall red posts in the middle of the road, in front of Wat Suthat.', tip: 'Free to see. Cross at the lights: the traffic circles fast here.' },
  { re: /Pak Khlong|flower market/i, img: ['s-pak-khlong', 'w-flowers-2', 'flower-market'], spot: 'Along Chak Phet Road by the river, under long tin roofs.', tip: 'Open 24 h. Early morning is busiest and freshest. Watch for carts behind you.' },
  { re: /Soi Nana|Talat Noi/i, img: ['s-soi-nana-cn', 's-talat-noi'], tip: 'Small bars open after 19:00. Narrow lanes: walk, do not Grab in.' },
  { re: /Yaowarat|Chinatown/i, img: ['w-yaowarat-1', 'chinatown-night'], spot: 'Yaowarat Road comes alive after 18:00 with neon signs and stalls on the pavement.', tip: 'Choose stalls with a queue and a fast turnover. Carry small notes: most stalls are cash only.' },
  { re: /River Kwai bridge|Bridge over the River Kwai|Walk across/i, img: ['kwai-bridge', 'w-kwainight-2'], spot: 'The black iron bridge at the end of River Kwai Road, next to the small station.', tip: 'Step into the side bays when the train horn sounds. Bridge Week shows run until 7 Dec at 19:00.' },
  { re: /Railway Centre/i, img: ['s-railway-centre', 'death-railway'], spot: 'Next to the Allied War Cemetery on Jaokannun Road.', tip: '฿160, 09:00–16:00. Allow 1 h; the upstairs gallery is the best part.' },
  { re: /Chung Kai/i, img: ['s-chung-kai', 'kanchanaburi-cemetery'], tip: 'Quiet and shaded. Dress respectfully; no drone.' },
  { re: /Khao Pun/i, img: ['s-khao-pun'], tip: 'About ฿30. Low ceilings and steps inside: wear shoes with grip.' },
  { re: /Phra That Cave/i, img: ['s-phra-that'], tip: 'Torch on the phone. Ask at the Erawan gate if it is open.' },
  { re: /Erawan|tier/i, img: ['w-erawan-1', 'erawan-tier', 'erawan'], spot: 'Park gate, then the trail starts behind the food stalls. Tiers are numbered on signs.', tip: '฿300 each, last entry 15:30. Swimming may still be off after the October floods: ask at the gate.' },
  { re: /Srinakarind|Tha Thung Na|reservoir/i, img: ['s-srinakarind'], tip: 'The viewpoint is listed to 18:00: be there by 17:15.' },
  { re: /Skywalk|Sunset on the river/i, img: ['w-kwainight-1', 'kwai-dusk'], tip: 'The Skywalk may shut before sunset. The bridge is the safe sunset spot.' },
  { re: /Keeree Tara/i, img: ['s-keeree-tara'], spot: 'Riverside terraces by the bridge, with wooden decks over the water.', tip: 'Ask for a table by the river. Busy after 18:30 during Bridge Week.' },
  { re: /JJ Night Market/i, img: ['s-jj-kan', 'night-market'], tip: 'Daily 17:00–22:00. Bring cash and a bag.' },
  { re: /Train Night Market/i, img: ['s-train-market', 'night-market'], tip: 'Thu–Sun only. Vintage stalls at the back, food in the middle.' },
  { re: /Ramkhamhaeng Night Market/i, img: ['s-ramkhamhaeng-market', 'night-market'], tip: 'Cash. Go hungry, it is a food market first.' },
  { re: /Chatuchak/i, img: ['s-chatuchak'], spot: 'Sections are numbered; take a photo of the map at gate 1.', tip: 'Go before 11:00. Very hot by midday; carry water.' },
  { re: /ICONSIAM/i, img: ['s-iconsiam', 'w-iconsiam-1'], spot: 'SookSiam food floor is on G: a floating-market style hall.', tip: 'Cards work everywhere. Cool place to wait out the afternoon heat.' },
  { re: /Benjakitti/i, img: ['s-benjakitti'], tip: 'Elevated walkway over wetland, about 2 km loop. Mosquito spray at dusk.' },
  { re: /Lumphini/i, img: ['s-lumphini'], tip: 'Look out for monitor lizards on the lake edge. They are harmless if left alone.' },
  { re: /Mahanakhon/i, img: ['s-mahanakhon'], tip: 'Buy tickets online for a sunset slot.' },
  { re: /Thong Lo/i, img: ['s-thong-lo'] },
  { re: /massage|Onsen/i, img: ['s-massage'], tip: 'Say how firm: "bao bao" for gentle. Tip ฿50–100 in cash.' },
  { re: /Rooftop|River Vibe|Saxophone|Chob|Burbrit|beer|drink/i, img: ['rooftop'], tip: 'Alcohol sales are allowed 11:00–24:00.' },
  { re: /Cannabis|Fat Buds/i, img: [], tip: 'Bring your passport. Shops can sell only with a doctor’s note, so ask at the counter.' },
  { re: /Zab Zab/i, img: ['f-food-somtam'], tip: 'Isan food: ask "phet nit noi" for a little spice.' },
  { re: /street food|Breakfast|Lunch|Dinner|Joke|Café|Cafe/i, img: ['street-food-stall'], tip: 'Cash for stalls, cards in cafés. Point and smile: menus often have pictures.' }
];

export const pickSpot = (t: string, has: (k: string) => boolean) => {
  for (const s of SPOTS) if (s.re.test(t)) return { p: s.img.find(has) || '', sp: s.spot || '', tp: s.tip || '' };
  return null;
};
