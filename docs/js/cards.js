// What Stableford needs from each club's card, men's tees.
// tees: [course rating, slope] from the GolfRSA course ratings list (published 2018).
// si: stroke index for holes 1 to 18. sure: the club's own site or two listings agree
const card=(si,sure,tees)=>({si:si.split(' ').map(Number),sure,tees});
export const CARDS={
  'Amanzimtoti Country Club':card('12 16 6 8 14 2 18 10 4 9 15 7 1 5 17 3 11 13',true,{White:[70.5,127],Blue:[69.1,123],Red:[66.3,116]}),
  'Bluff National Park Golf Club':card('14 8 10 4 18 6 12 16 2 7 17 9 3 13 11 15 1 5',true,{White:[72.1,137],Blue:[68.8,127],Red:[65.6,119]}),
  'Camelot Country Club':card('15 17 3 11 5 1 9 13 7 16 18 12 10 6 2 14 4 8',false,{White:[69.5,129],Blue:[67.8,125],Red:[64.1,114]}),
  'Cotswold Downs':card('6 4 8 10 16 12 18 2 14 7 9 5 15 13 11 17 1 3',false,{Yellow:[75.6,143],White:[72.9,142],Blue:[68.9,138],Pink:[65.8,131]}),
  'Durban Country Club':card('5 9 13 17 1 11 7 15 3 12 2 14 8 4 16 6 10 18',false,{Yellow:[73.4,138],White:[72,134],Blue:[69.7,127],Red:[68.2,123]}),
  'Durban Country Club - Beachwood':card('5 15 11 13 9 1 17 7 3 4 8 16 6 18 2 12 14 10',false,{Yellow:[72,136],White:[71.2,134],Blue:[68.8,124],Red:[68,121]}),
  'Kloof Country Club':card('4 14 2 8 10 12 16 18 6 1 15 17 13 5 3 7 11 9',true,{Yellow:[71,130],White:[70,129],Blue:[67.2,122],Red:[66.5,119]}),
  'Mount Edgecombe - The Lakes':card('5 13 17 3 9 7 11 15 1 8 4 18 6 10 14 2 12 16',true,{Yellow:[73.1,135],White:[71.3,134],Blue:[69.6,122],Red:[67.3,118]}),
  'Mount Edgecombe - The Woods':card('10 6 16 18 8 2 4 14 12 7 9 15 5 13 17 1 11 3',false,{Yellow:[71.4,134],White:[70.2,131],Blue:[68.6,127],Red:[66.2,123]}),
  'Royal Durban Golf Club':card('6 18 8 2 12 10 16 4 14 5 13 11 17 9 1 7 3 15',true,{Yellow:[72.5,131],White:[71.6,128],Blue:[68.9,121],Pink:[67.1,117]}),
  'Windsor Park Golf Course':card('7 15 3 9 5 1 13 17 11 4 14 18 6 12 8 16 2 10',true,{Yellow:[71.9,130],White:[70.5,127],Red:[68,121]})
};
// The card for one course and tee. Details typed in on the phone win over the list above
export function courseCard(course,tee){
  const base=CARDS[course.name], own=course.card||{};
  const tees={...base?.tees,...own.tees}, names=Object.keys(tees);
  const picked=names.includes(tee)?tee:names.includes('White')?'White':names[0]||'Card';
  return {tee:picked,names,rating:tees[picked],si:own.si||base?.si,sure:!!own.si||!!base?.sure};
}
