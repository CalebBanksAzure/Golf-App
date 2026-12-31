// Golf courses offered in the course list. Names only: par and green points are set in Setup
const DURBAN=['Amanzimtoti Country Club','Athlone Golf Club','Bluff National Park Golf Club','Camelot Country Club','Cato Ridge Country Club','Chatsworth Golf Club','Cotswold Downs','Durban Country Club','Durban Country Club - Beachwood','Kloof Country Club','Maidstone Golf Club','Mount Edgecombe - The Lakes','Mount Edgecombe - The Woods','Papwa Sewgolum (Durban Golf Club)','Royal Durban Golf Club','Umbogintwini Golf Club','Windsor Park Golf Course'];
const NORTH_COAST=['Prince\'s Grant Golf Estate','Simbithi Country Club','Umhlali Country Club','Zimbali Country Club','Zimbali Lakes Golf Resort'];
const ELSEWHERE=['Arabella Golf Club','Bloemfontein Golf Club','Fancourt','George Golf Club','Glendower Golf Club','Humewood Golf Club','Leopard Creek','Maritzburg Golf Club','Mowbray Golf Club','Pearl Valley','Pinnacle Point','Pretoria Country Club','Royal Cape Golf Club','Royal Johannesburg & Kensington','San Lameer','Selborne Golf Estate','Steenberg Golf Club','Victoria Country Club','Westlake Golf Club','Wild Coast Sun Country Club'];
export const CLUBS=[...DURBAN,...NORTH_COAST,...ELSEWHERE];
export const NINE_HOLES=['Maidstone Golf Club'];
// Par for holes 1 to 18, men's card, from online scorecards. Courses not listed here have no confirmed pars
export const PARS={
  'Amanzimtoti Country Club':'544344354544443435',
  'Bluff National Park Golf Club':'534444534443445354',
  'Camelot Country Club':'434344454434344454',
  'Cotswold Downs':'544434345444534345',
  'Durban Country Club':'435344454543453444',
  'Durban Country Club - Beachwood':'435544344453444453',
  'Kloof Country Club':'434353544434444453',
  'Mount Edgecombe - The Lakes':'453444354443445435',
  'Mount Edgecombe - The Woods':'443434453435453444',
  'Royal Durban Golf Club':'434453444543534445',
  'Windsor Park Golf Course':'454344534435435444'};
// Camelot's first version had the pars of holes 12 and 17 wrong. Courses saved with them are put right
export const OLD_PARS={'Camelot Country Club':'434344454435344444'};
// Nine greens played twice from different tees for 18 holes
export const TWICE=['Camelot Country Club'];
// Other names and spellings people search for
export const ALIASES={'Durban Country Club - Beachwood':'beechwood','Papwa Sewgolum (Durban Golf Club)':'reservoir hills','Royal Durban Golf Club':'durban royal greyville'};
// Scorecard length in metres of holes 1 to 18, to catch a downloaded map of the wrong hole.
// Windsor Park also has a short mashie course with its own holes 1 to 9
export const LENGTHS={'Windsor Park Golf Course':[353,427,410,206,319,385,442,133,309,344,147,405,313,180,441,316,338,311]};
