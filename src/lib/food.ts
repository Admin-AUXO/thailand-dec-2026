export const DIET: [string, string, string, string][] = [
  ['veg', 'Vegetarian', 'กินมังสวิรัติ', 'no meat, fish or seafood'],
  ['vegan', 'Vegan (jay)', 'กินเจ', 'no animal products'],
  ['halal', 'Halal', 'ขออาหารฮาลาล', 'halal food'],
  ['nopork', 'No pork', 'ไม่กินหมู', 'no pork'],
  ['nobeef', 'No beef', 'ไม่กินเนื้อวัว', 'no beef'],
  ['nosea', 'No seafood', 'ไม่กินอาหารทะเล', 'no seafood'],
  ['nofish', 'No fish sauce', 'ไม่ใส่น้ำปลา', 'no fish sauce'],
  ['nopaste', 'No shrimp paste', 'ไม่ใส่กะปิ', 'no shrimp paste'],
  ['noegg', 'No egg', 'ไม่ใส่ไข่', 'no egg'],
  ['nonut', 'No peanuts', 'ไม่ใส่ถั่วลิสง', 'no peanuts'],
  ['nomilk', 'No milk', 'ไม่ใส่นม', 'no milk'],
  ['nomsg', 'No MSG', 'ไม่ใส่ผงชูรส', 'no MSG']
];
export const ALLERGY: [string, string, string][] = [
  ['nut', 'Peanuts', 'ถั่วลิสง'],
  ['shrimp', 'Shrimp', 'กุ้ง'],
  ['shell', 'Shellfish', 'หอย'],
  ['fish', 'Fish', 'ปลา'],
  ['egg', 'Egg', 'ไข่'],
  ['milk', 'Milk', 'นม']
];
export const TASTE: [string, string, string][] = [
  ['mild', 'Not spicy', 'ไม่เผ็ด'],
  ['little', 'A little spicy', 'เผ็ดนิดหน่อย'],
  ['lesssweet', 'Less sweet', 'หวานน้อย']
];

export type Dish = { n: string; th: string; d: string; m: string; has: string; s: number; k: string; w?: string };
export const DISHES: Dish[] = [
  { n: 'Khao tom', th: 'ข้าวต้ม', d: 'Soft rice soup, easy on the stomach', m: 'bl', has: 'pork fishsauce', s: 0, k: 'light warm', w: 'Morning stalls' },
  { n: 'Jok', th: 'โจ๊ก', d: 'Smooth rice porridge with ginger', m: 'bn', has: 'pork egg', s: 0, k: 'light warm', w: 'Joke stalls' },
  { n: 'Moo ping and sticky rice', th: 'หมูปิ้งข้าวเหนียว', d: 'Grilled pork skewers, the Thai breakfast', m: 'b', has: 'pork fishsauce milk', s: 0, k: 'protein quick', w: 'Street grills' },
  { n: 'Eggs, toast and coffee', th: 'ไข่กระทะ ขนมปัง', d: 'Pan eggs the old Bangkok way', m: 'b', has: 'egg pork milk', s: 0, k: 'protein', w: 'On Lok Yun' },
  { n: 'Khao man gai', th: 'ข้าวมันไก่', d: 'Poached chicken on rich rice', m: 'bld', has: 'chicken', s: 0, k: 'protein' },
  { n: 'Pad thai', th: 'ผัดไทย', d: 'Noodles with prawns, peanuts and lime', m: 'ld', has: 'shrimp egg nut fishsauce', s: 0, k: 'filling', w: 'Chinatown stalls' },
  { n: 'Pad kra pao', th: 'ผัดกะเพรา', d: 'Holy basil stir-fry with rice', m: 'ld', has: 'pork fishsauce oyster', s: 2, k: 'protein quick' },
  { n: 'Khao pad', th: 'ข้าวผัด', d: 'Fried rice, always cooked to order', m: 'ld', has: 'egg fishsauce', s: 0, k: 'filling quick' },
  { n: 'Som tam', th: 'ส้มตำ', d: 'Green papaya salad, raw', m: 'ld', has: 'shrimp nut fishsauce', s: 2, k: 'light raw' },
  { n: 'Gai yang', th: 'ไก่ย่าง', d: 'Grilled chicken with sticky rice', m: 'ld', has: 'chicken fishsauce', s: 0, k: 'protein', w: 'Zab Zab' },
  { n: 'Tom yum', th: 'ต้มยำ', d: 'Hot and sour soup', m: 'ld', has: 'shrimp fishsauce', s: 2, k: 'light warm' },
  { n: 'Tom kha gai', th: 'ต้มข่าไก่', d: 'Gentle coconut chicken soup', m: 'ld', has: 'chicken fishsauce', s: 1, k: 'warm' },
  { n: 'Gaeng jued', th: 'แกงจืด', d: 'Clear soup with tofu, very mild', m: 'ld', has: 'pork fishsauce', s: 0, k: 'light warm' },
  { n: 'Pad pak ruam', th: 'ผัดผักรวม', d: 'Stir-fried mixed vegetables', m: 'ld', has: 'oyster', s: 0, k: 'light veg' },
  { n: 'Pad pak kood', th: 'ผัดผักกูด', d: 'Stir-fried wild fern', m: 'ld', has: 'oyster', s: 0, k: 'light veg', w: 'Jungle kitchens' },
  { n: 'Pad see ew', th: 'ผัดซีอิ๊ว', d: 'Wide noodles, soy and greens', m: 'ld', has: 'egg pork oyster', s: 0, k: 'filling' },
  { n: 'Fishball noodles', th: 'ก๋วยเตี๋ยวลูกชิ้นปลา', d: 'Order dry (haeng) for the best bite', m: 'ld', has: 'fish fishsauce', s: 0, k: 'quick', w: 'Lim Lao Ngow' },
  { n: 'Guay jub', th: 'ก๋วยจั๊บ', d: 'Peppery rolled noodle soup with pork', m: 'ldn', has: 'pork fishsauce', s: 1, k: 'warm', w: 'Guay Jub Ouan Pochana' },
  { n: 'Oyster omelette', th: 'หอยทอด', d: 'Crispy egg and oysters', m: 'd', has: 'shell egg fishsauce', s: 0, k: 'filling', w: 'Nai Mong' },
  { n: 'Pla kang', th: 'ปลาคัง', d: 'River catfish, steamed or in soup', m: 'ld', has: 'fish fishsauce', s: 1, k: 'protein', w: 'Keeree Tara' },
  { n: 'Gaeng pa', th: 'แกงป่า', d: 'Jungle curry, no coconut, very hot', m: 'ld', has: 'pork shrimppaste fishsauce', s: 3, k: 'warm', w: 'River View' },
  { n: 'Green curry', th: 'แกงเขียวหวาน', d: 'Coconut curry with basil', m: 'ld', has: 'chicken shrimppaste fishsauce', s: 2, k: 'filling' },
  { n: 'Khao pad jay', th: 'ข้าวผัดเจ', d: 'Vegan fried rice, at yellow เจ signs', m: 'ld', has: '', s: 0, k: 'filling quick' },
  { n: 'Pad pak jay', th: 'ผัดผักเจ', d: 'Stir-fried greens, vegan sauce', m: 'ld', has: '', s: 0, k: 'light veg' },
  { n: 'Pad tao hoo', th: 'ผัดเต้าหู้เจ', d: 'Tofu stir-fry, ask for the jay version', m: 'ld', has: 'soy', s: 0, k: 'protein' },
  { n: 'Kuay tiew jay', th: 'ก๋วยเตี๋ยวเจ', d: 'Vegan noodle soup', m: 'bldn', has: 'soy', s: 0, k: 'warm light' },
  { n: 'Pad thai jay', th: 'ผัดไทยเจ', d: 'Tofu and peanuts, no egg or prawns', m: 'ld', has: 'nut soy', s: 0, k: 'filling' },
  { n: 'Tao hoo tod', th: 'เต้าหู้ทอด', d: 'Crispy tofu, sauce on the side', m: 'sd', has: 'soy', s: 0, k: 'protein quick' },
  { n: 'Plain rice with fried egg', th: 'ข้าวไข่ดาว', d: 'Simple, cooked to order', m: 'bld', has: 'egg', s: 0, k: 'quick protein' },
  { n: 'Mango sticky rice', th: 'ข้าวเหนียวมะม่วง', d: 'Coconut rice with ripe mango', m: 's', has: '', s: 0, k: 'sweet', w: 'Chinatown' },
  { n: 'Banana or peeled orange', th: 'กล้วย ส้ม', d: 'Fruit you peel yourself', m: 'bs', has: '', s: 0, k: 'light quick' },
  { n: 'Fresh coconut', th: 'มะพร้าวอ่อน', d: 'Opened in front of you', m: 's', has: '', s: 0, k: 'light cold' },
  { n: 'Thong muan', th: 'ทองม้วน', d: 'Crisp rolled coconut wafers', m: 's', has: 'egg', s: 0, k: 'sweet', w: 'Kaew Boutique' },
  { n: 'Ham and cheese toastie', th: 'แซนวิชแฮมชีส', d: 'Pressed hot at 7-Eleven', m: 'bsn', has: 'pork milk', s: 0, k: 'quick', w: '7-Eleven' },
  { n: 'Boiled eggs', th: 'ไข่ต้ม', d: 'Protein in two minutes', m: 'bsn', has: 'egg', s: 0, k: 'protein quick', w: '7-Eleven' },
  { n: 'Salted nuts', th: 'ถั่วอบเกลือ', d: 'Keeps well on the bike', m: 's', has: 'nut', s: 0, k: 'protein quick', w: '7-Eleven' },
  { n: 'Soy milk', th: 'นมถั่วเหลือง', d: 'Sealed carton, Lactasoy', m: 'bsn', has: 'soy', s: 0, k: 'light quick', w: '7-Eleven' }
];
export const ASK = [
  'What was the best small moment today?',
  'What are you looking forward to tomorrow?',
  'What would make tomorrow easier for you?',
  'What is something you have never told me about a holiday you loved?',
  'Which place today would you bring us back to, and why?',
  'What have you been proud of this year?',
  'What should we always remember about this week?'
];
