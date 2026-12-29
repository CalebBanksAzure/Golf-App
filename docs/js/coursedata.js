// Hole maps made by tools/get-courses.mjs, so nothing has to be marked by hand
import {fits} from './geo.js';
import {LENGTHS} from './clubs.js';
let mapped={};
// Leaves out downloaded holes that are far too short or long to be the real ones
export const checked=all=>Object.fromEntries(Object.entries(all).map(([name,holes])=>
  [name,holes.map((h,i)=>h&&fits(h.line,LENGTHS[name]?.[i])?h:null)]));
export async function loadCourses(){try{mapped=checked(await (await fetch('courses.json')).json());}catch{}}
export const shapes=(name,i)=>mapped[name]?.[i];
export function applyMap(c){
  mapped[c?.name]?.forEach((h,i)=>{
    const t=c.holes[i]??={par:h?.par||4};
    if(!h){
      // Only a downloaded map saves a green outline, so this is a wrong hole saved earlier. Hand-marked points stay
      if(t.green){delete t.tee;delete t.middle;delete t.green;}
      return;
    }
    t.tee=h.tee;t.middle=h.middle;t.green=h.green;delete t.front;delete t.back;
  });
}
