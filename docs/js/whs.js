// World Handicap System sums. HNA's own figure is the official one
export const differential=(gross,cr,slope)=>Math.round((113/slope)*(gross-cr)*10)/10;
export const courseHandicap=(index,cr,slope,par)=>Math.round(index*slope/113+(cr-par));
// Uses the latest 20 differentials; with fewer, fewer count and some are adjusted down
export function handicapIndex(all){
  const d=all.slice(-20).sort((a,b)=>a-b), n=d.length;
  if(n<3)return null;
  const [use,adj]=n===3?[1,-2]:n===4?[1,-1]:n===5?[1,0]:n===6?[2,-1]:n<9?[2,0]:n<12?[3,0]:n<15?[4,0]:n<17?[5,0]:n<19?[6,0]:n<20?[7,0]:[8,0];
  return Math.min(54,Math.round((d.slice(0,use).reduce((a,b)=>a+b,0)/use+adj)*10)/10);
}
