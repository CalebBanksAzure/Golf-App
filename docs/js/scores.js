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
