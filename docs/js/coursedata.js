// Hole maps made by tools/get-courses.mjs, so nothing has to be marked by hand
let mapped={};
export async function loadCourses(){try{mapped=await (await fetch('courses.json')).json();}catch{}}
export const shapes=(name,i)=>mapped[name]?.[i];
export function applyMap(c){
  mapped[c?.name]?.forEach((h,i)=>{
    const t=c.holes[i]??={par:h.par||4};
    t.tee=h.tee;t.middle=h.middle;t.green=h.green;delete t.front;delete t.back;
  });
}
