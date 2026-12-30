// Hole maps made by tools/get-courses.mjs, so nothing has to be marked by hand
import {fits,metres} from './geo.js';
import {LENGTHS} from './clubs.js';
let mapped={};
// Leaves out downloaded holes that are far too short or long to be the real ones
export const checked=all=>Object.fromEntries(Object.entries(all).map(([name,holes])=>
  [name,holes.map((h,i)=>h&&fits(h.line,LENGTHS[name]?.[i])?h:null)]));
// The mapped tee box beside the start of the hole is a truer tee than the start of the line
export function snapTee(h){
  const centre=o=>({lat:o.reduce((a,p)=>a+p[0],0)/o.length,lon:o.reduce((a,p)=>a+p[1],0)/o.length});
  const near=(h.teebox||[]).map(centre).map(p=>[metres(h.tee,p),p]).sort((a,b)=>a[0]-b[0])[0];
  if(near&&near[0]<=20)h.tee=near[1];
}
export async function loadCourses(){try{mapped=checked(await (await fetch('courses.json')).json());Object.values(mapped).flat().forEach(h=>h&&snapTee(h));}catch{}}
export const shapes=(name,i)=>mapped[name]?.[i];
export function applyMap(c){
  mapped[c?.name]?.forEach((h,i)=>{
    const t=c.holes[i]??={par:h?.par||4};
    if(!h){
      // Only a downloaded map saves a green outline, so this is a wrong hole saved earlier. Hand-marked points stay
      if(t.green){if(!t.ownTee)delete t.tee;delete t.middle;delete t.green;}
      return;
    }
    if(!t.ownTee)t.tee=h.tee;t.middle=h.middle;t.green=h.green;delete t.front;delete t.back;
  });
}
