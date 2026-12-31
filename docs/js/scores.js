// The number that counts on each hole. Pure, so it can be tested in Node.
// A player's own entry always wins. Without one, the lowest number anyone else entered for them
export function counted(own,offers){
  const out={};
  for(const offer of offers)for(const [h,v] of Object.entries(offer||{}))out[h]=Math.min(v,out[h]??v);
  return {...out,...own};
}
