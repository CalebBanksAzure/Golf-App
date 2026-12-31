// The number that counts on each hole. Pure, so it can be tested in Node.
// A player's own entry always wins. Without one, the lowest number anyone else entered for them
export function counted(own,offers){
  const out={};
  for(const offer of offers)for(const [h,v] of Object.entries(offer||{}))out[h]=Math.min(v,out[h]??v);
  return {...out,...own};
}

// Shots over or under the par of the holes actually scored
export const toPar=(scores,pars)=>Object.entries(scores).reduce((a,[h,v])=>a+v-(pars[h]??4),0);
export const parText=n=>n>0?`+${n}`:n<0?`${n}`:'Level';
// Who had the fewest shots, compared only on holes that every player has a score for
export function winner(cards){
  const holes=Object.keys(cards[0].scores).filter(h=>cards.every(c=>c.scores[h]!=null));
  if(cards.length<2||!holes.length)return null;
  const totals=cards.map(c=>holes.reduce((a,h)=>a+c.scores[h],0)), best=Math.min(...totals);
  const rest=totals.filter(t=>t>best);
  return {first:cards.map((c,i)=>i).filter(i=>totals[i]===best),margin:rest.length?Math.min(...rest)-best:0,holes:holes.length};
}

// Stableford (Rule 21.1) with the World Handicap System's 95% allowance for individual play.
// par is the 18-hole par; a 9-hole course gets the share for its holes
export const playingHcp=(index,rating,slope,par,holes=18)=>Math.round((index*slope/113+rating-par)*.95*holes/18);
// Strokes received on hole i. The lowest stroke index gets the first one. A plus handicap gives them back from the highest
export function strokesOn(hcp,si,i){
  const n=si.length, rank=si.filter(v=>v<si[i]).length+1;
  return Math.floor(hcp/n)+(rank<=(hcp%n+n)%n?1:0);
}
// Net par is 2 points, one more for each shot better, nothing for net double bogey or worse
export const points=(gross,par,strokes)=>Math.max(0,2+par+strokes-gross);
export function stableford(scores,pars,si,hcp){
  const holes=Object.fromEntries(Object.entries(scores).map(([h,v])=>{
    const strokes=strokesOn(hcp,si,+h);
    return [h,{strokes,points:points(v,pars[h]??4,strokes)}];
  }));
  return {holes,total:Object.values(holes).reduce((a,x)=>a+x.points,0)};
}
// A handicap as typed: 0 to 54 with one decimal, or null if it is not one
export function readHcp(text){
  const t=String(text??'').trim().replace(',','.');
  return /^\d+(\.\d)?$/.test(t)&&+t<=54?+t:null;
}
