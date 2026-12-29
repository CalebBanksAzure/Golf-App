// Downloads the hole maps for our courses into docs/courses.json. Run: node tools/get-courses.mjs
import {writeFileSync} from 'node:fs';
const BOX='-30.05,30.85,-29.70,31.15';
const WANT={'Durban Country Club - Beachwood':/beachwood/i,'Royal Durban Golf Club':/royal durban/i,'Bluff National Park Golf Club':/bluff national/i};
const query=`[out:json][timeout:90];(wr["leisure"="golf_course"](${BOX});way["golf"~"^(hole|green)$"](${BOX}););out body geom;`;
const res=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',
  headers:{'User-Agent':'golf-guide-course-download','Content-Type':'application/x-www-form-urlencoded'},
  body:'data='+encodeURIComponent(query)});
if(!res.ok){console.log(`The map server answered ${res.status}. Wait a minute and run it again.`);process.exit(1);}
const all=(await res.json()).elements;
const point=p=>({lat:p.lat,lon:p.lon});
const inside=(p,b)=>p.lat>=b.minlat&&p.lat<=b.maxlat&&p.lon>=b.minlon&&p.lon<=b.maxlon;
const centre=g=>{const o=g.slice(0,-1);return {lat:o.reduce((a,p)=>a+p.lat,0)/o.length,lon:o.reduce((a,p)=>a+p.lon,0)/o.length};};
const gap=(a,b)=>Math.hypot((a.lat-b.lat)*111195,(a.lon-b.lon)*96500);
const greens=all.filter(e=>e.tags?.golf==='green'&&e.geometry);
const out={};
for(const [name,match] of Object.entries(WANT)){
  const c=all.find(e=>e.tags?.leisure==='golf_course'&&e.bounds&&match.test(e.tags.name||''));
  const holes=[];
  for(const h of c?all.filter(e=>e.tags?.golf==='hole'&&e.geometry&&inside(e.geometry[0],c.bounds)):[]){
    const i=+h.tags.ref-1, end=h.geometry.at(-1);
    if(!(i>=0&&i<18)||holes[i])continue;
    const g=greens.map(g=>({g,d:gap(centre(g.geometry),end)})).sort((a,b)=>a.d-b.d)[0];
    const near=g&&g.d<60?g.g.geometry:null;
    holes[i]={par:+h.tags.par||null,tee:point(h.geometry[0]),middle:near?centre(near):point(end),green:near?near.map(p=>[p.lat,p.lon]):null};
  }
  const count=holes.filter(Boolean).length;
  console.log(`${name}: ${count} holes, ${holes.filter(h=>h?.green).length} green outlines`);
  if(count===18)out[name]=holes; else console.log('  Not saved, it needs all 18 holes');
}
if(!Object.keys(out).length){console.log('Nothing saved.');process.exit(1);}
writeFileSync(new URL('../docs/courses.json',import.meta.url),JSON.stringify(out));
console.log('Saved to docs/courses.json');
