// Asks OpenStreetMap what is mapped at our courses. Run: node tools/check-courses.mjs
const BOX='-30.15,30.80,-29.70,31.15';
const WANT={'Beachwood':/beachwood/i,'Royal Durban':/royal durban/i,'Bluff':/bluff/i,'Windsor Park':/windsor/i,'Amanzimtoti':/amanzimtoti/i};
const query=`[out:json][timeout:60];(wr["leisure"="golf_course"](${BOX});nwr["golf"~"^(hole|green|tee|pin)$"](${BOX}););out body bb;`;

const res=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',
  headers:{'User-Agent':'golf-guide-course-check','Content-Type':'application/x-www-form-urlencoded'},
  body:'data='+encodeURIComponent(query)});
if(!res.ok){console.log(`The map server answered ${res.status}. Wait a minute and run it again.`);process.exit(1);}
const all=(await res.json()).elements;
const courses=all.filter(e=>e.tags?.leisure==='golf_course'&&e.bounds);
const parts=all.filter(e=>e.tags?.golf);
const at=e=>e.center||(e.bounds?{lat:(e.bounds.minlat+e.bounds.maxlat)/2,lon:(e.bounds.minlon+e.bounds.maxlon)/2}:e);
const inside=(p,b)=>p.lat>=b.minlat&&p.lat<=b.maxlat&&p.lon>=b.minlon&&p.lon<=b.maxlon;

console.log(`Found ${courses.length} golf courses and ${parts.length} holes, greens, tees and pins around Durban.`);
console.log('Courses: '+(courses.map(c=>c.tags.name||'(no name)').join(', ')||'none'));

for(const [label,match] of Object.entries(WANT)){
  const found=courses.filter(c=>match.test(c.tags.name||''));
  if(!found.length){console.log(`\n${label}: no course outline with that name`);continue;}
  for(const c of found){
    const mine=parts.filter(p=>inside(at(p),c.bounds));
    const count=k=>mine.filter(p=>p.tags.golf===k).length;
    const nums=[...new Set(mine.filter(p=>p.tags.golf==='hole').map(p=>+p.tags.ref).filter(Boolean))].sort((a,b)=>a-b);
    console.log(`\n${c.tags.name}\n  holes ${count('hole')}, greens ${count('green')}, tees ${count('tee')}, pins ${count('pin')}\n  hole numbers: ${nums.join(' ')||'none'}`);
  }
}
