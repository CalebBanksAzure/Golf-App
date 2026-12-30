// Downloads the hole maps for our courses into docs/courses.json. Run: node tools/get-courses.mjs
// For one course only: node tools/get-courses.mjs camelot
import {readFileSync,writeFileSync} from 'node:fs';
import {addTrees} from './trees.mjs';
import {LENGTHS,TWICE} from '../docs/js/clubs.js';
import {fits,lineLength} from '../docs/js/geo.js';
const BOX='-30.15,30.75,-29.70,31.15';
const ALL={'Durban Country Club - Beachwood':/beachwood/i,'Royal Durban Golf Club':/royal durban/i,'Bluff National Park Golf Club':/bluff national/i,
  'Windsor Park Golf Course':/windsor/i,'Amanzimtoti Country Club':/amanzimtoti/i,
  'Camelot Country Club':/camelot/i};
const only=(process.argv[2]||'').toLowerCase();
const WANT=Object.fromEntries(Object.entries(ALL).filter(([name])=>name.toLowerCase().includes(only)));
if(!Object.keys(WANT).length){console.log(`No course in the list is called ${only}.`);process.exit(1);}
async function ask(query){
  for(let go=1;;go++){
    const res=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',
      headers:{'User-Agent':'golf-guide-course-download','Content-Type':'application/x-www-form-urlencoded'},
      body:'data='+encodeURIComponent(`[out:json][timeout:90];${query}out body geom;`)});
    if(res.ok)return (await res.json()).elements;
    if(go===3){console.log(`The map server answered ${res.status}. Wait a few minutes and run it again.`);process.exit(1);}
    console.log('The map server is busy, trying again...');await new Promise(r=>setTimeout(r,20000));
  }
}
const all=await ask(`(wr["leisure"="golf_course"](${BOX});way["golf"](${BOX});relation["golf"](${BOX}););`);
// Water and trees, only around our courses
const boxes=Object.values(WANT).map(m=>all.find(e=>e.tags?.leisure==='golf_course'&&e.bounds&&m.test(e.tags.name||''))?.bounds).filter(Boolean)
  .map(b=>`${b.minlat},${b.minlon},${b.maxlat},${b.maxlon}`);
const land=boxes.length?await ask(`(${boxes.map(b=>`wr["natural"~"^(water|wood)$"](${b});way["landuse"="forest"](${b});way["waterway"~"^(stream|river|drain|canal)$"](${b});node["natural"="tree"](${b});`).join('')});`):[];
// Outlines of a way, or the outer edges of a shape made of several ways
const outlines=e=>(e.geometry?[e.geometry]:(e.members||[]).filter(m=>m.role!=='inner'&&m.geometry).map(m=>m.geometry))
  .map(g=>g.map(p=>[+p.lat.toFixed(6),+p.lon.toFixed(6)]));
const xy=([lat,lon])=>[lon*96500,lat*111195];
// Metres from a point to the line a hole is played along
function off(p,line){
  const [x,y]=xy(p);let best=Infinity;
  for(let i=1;i<line.length;i++){
    const [ax,ay]=xy(line[i-1]),[bx,by]=xy(line[i]),dx=bx-ax,dy=by-ay;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
    best=Math.min(best,Math.hypot(x-ax-t*dx,y-ay-t*dy));
  }
  return best;
}
const point=p=>({lat:p.lat,lon:p.lon});
const inside=(p,b)=>p.lat>=b.minlat&&p.lat<=b.maxlat&&p.lon>=b.minlon&&p.lon<=b.maxlon;
const centre=g=>{const o=g.slice(0,-1);return {lat:o.reduce((a,p)=>a+p.lat,0)/o.length,lon:o.reduce((a,p)=>a+p.lon,0)/o.length};};
const gap=(a,b)=>Math.hypot((a.lat-b.lat)*111195,(a.lon-b.lon)*96500);
const greens=all.filter(e=>e.tags?.golf==='green'&&e.geometry);
const out={};
for(const [name,match] of Object.entries(WANT)){
  const c=all.find(e=>e.tags?.leisure==='golf_course'&&e.bounds&&match.test(e.tags.name||''));
  const holes=[], card=LENGTHS[name];
  // A club can also have a short course using the same hole numbers, so the closest to the scorecard goes first
  const line=h=>h.geometry.map(p=>[p.lat,p.lon]);
  const miss=h=>card?Math.abs(lineLength(line(h))-card[h.tags.ref-1]):0;
  const ways=c?all.filter(e=>e.tags?.golf==='hole'&&e.geometry&&inside(e.geometry[0],c.bounds)&&e.tags.ref>=1&&e.tags.ref<=18):[];
  for(const h of ways.sort((a,b)=>miss(a)-miss(b))){
    const i=+h.tags.ref-1, end=h.geometry.at(-1);
    if(!Number.isInteger(i)||holes[i]||!fits(line(h),card?.[i]))continue;
    const g=greens.map(g=>({g,d:gap(centre(g.geometry),end)})).sort((a,b)=>a.d-b.d)[0];
    const near=g&&g.d<60?g.g.geometry:null;
    holes[i]={par:+h.tags.par||null,tee:point(h.geometry[0]),middle:near?centre(near):point(end),green:near?near.map(p=>[p.lat,p.lon]):null,
      line:line(h),fairway:[],bunker:[],teebox:[],water:[],stream:[],wood:[],trees:[]};
  }
  const real=holes.filter(Boolean), count=real.length;
  // With scorecard lengths to check against, a course with some holes unmapped is still worth saving
  const keep=count===18||((!!card||TWICE.includes(name))&&count>=9);
  if(keep){
    // Fairways, bunkers and tee boxes belong to whichever hole they sit closest to
    for(const e of all){
      const kind={fairway:'fairway',bunker:'bunker',tee:'teebox'}[e.tags?.golf];
      if(kind)for(const o of outlines(e)){
        const d=real.map(h=>o.reduce((a,p)=>a+off(p,h.line),0)/o.length), i=d.indexOf(Math.min(...d));
        if(d[i]<60)real[i][kind].push(o);
      }
    }
    // Water and trees can be shared between holes
    for(const e of [...all,...land]){
      const t=e.tags||{};
      if(t.natural==='tree'){const p=[+e.lat.toFixed(6),+e.lon.toFixed(6)];for(const h of real)if(off(p,h.line)<60)h.trees.push(p);continue;}
      const kind=t.natural==='water'||/water_hazard/.test(t.golf||'')?'water':t.waterway?'stream':t.natural==='wood'||t.landuse==='forest'?'wood':null;
      if(kind)for(const o of outlines(e))for(const h of real)if(o.some(p=>off(p,h.line)<80))h[kind].push(o);
    }
  }
  const n=k=>real.filter(h=>h[k].length).length;
  console.log(`${name}: ${count} holes, ${real.filter(h=>h.green).length} green outlines`);
  console.log(`  holes with: fairway ${n('fairway')}, bunkers ${n('bunker')}, tee boxes ${n('teebox')}, water ${real.filter(h=>h.water.length||h.stream.length).length}, trees ${real.filter(h=>h.wood.length||h.trees.length).length}`);
  if(keep){
    console.log('  Reading the satellite pictures for trees, this takes a minute...');
    const missed=await addTrees(real,off);
    console.log(`  tree patches found: ${real.reduce((a,h)=>a+h.canopy.length,0)}${missed?` (${missed} spots had no picture)`:''}`);
  }
  if(!keep){console.log('  Not saved, it needs all 18 holes');continue;}
  // Nine greens played twice: a back nine hole with no map of its own uses the front nine one
  out[name]=Array.from({length:18},(_,i)=>holes[i]||(TWICE.includes(name)&&holes[i%9])||null);
  const gaps=out[name].flatMap((h,i)=>h?[]:i+1);
  if(gaps.length)console.log(`  No map that matches the scorecard for holes ${gaps.join(' ')}. Set those up in the app`);
}
if(!Object.keys(out).length){console.log('Nothing saved.');process.exit(1);}
// Courses that were not downloaded this time keep the map they already have
const file=new URL('../docs/courses.json',import.meta.url);
writeFileSync(file,JSON.stringify({...JSON.parse(readFileSync(file,'utf8')),...out}));
console.log('Saved to docs/courses.json');
