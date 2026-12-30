import {S,ui,course,hole,save,holeRange,setPoint,applyPars,$} from './state.js';
import {parseCoords} from './geo.js';
import {gps,dist} from './gps.js';
import {render} from './render.js';

export function paste(k){
  const t=prompt('Paste the coordinates from Google Maps, e.g. -29.812345, 31.012345'); if(!t)return;
  const p=parseCoords(t); if(!p)return alert('Those do not look like coordinates');
  setPoint(course(),S.hole,k,p); save(); render();
}


export function go(i){S.hole=i;save();render();}
// Previous or next hole. Setup covers the whole course, Play only the match holes
export function step(d){
  const list=ui.view==='setup'?holeRange(1,course().count||course().holes.length,course().count||course().holes.length):S.play;
  const i=list.indexOf(S.hole);
  go(list[(i+d+list.length)%list.length]);
}
export function startMatch(){
  const name=ui.pick, pick=S.courses.findIndex(c=>c.name===name), count=+$('#count').value, from=+$('#from').value, to=+$('#to').value;
  if(!name)return;
  if(![count,from,to].every(v=>Number.isInteger(v)&&v>=1&&v<=36))return alert('Use whole numbers from 1 to 36');
  if(from>count||to>count)return alert(`This course has ${count} holes`);
  if(Object.keys(S.scores).length&&!confirm('This clears the unfinished card. Continue?'))return;
  if(pick<0){S.courses.push({name,holes:[]});S.c=S.courses.length-1;}else S.c=pick;
  // Marked points are kept even if the hole count is lowered
  while(course().holes.length<count)course().holes.push({par:4});
  course().count=count;
  applyPars(course());
  S.play=holeRange(from,to,count);S.hole=S.play[0];S.scores={};ui.view='play';save();render();
}
export function score(d){const v=(S.scores[S.hole]??hole().par)+d;S.scores[S.hole]=Math.max(1,v);save();render();}
export function next(){S.scores[S.hole]??=hole().par;if(S.hole===S.play.at(-1)){ui.view='card';save();render();}else step(1);}
export function finish(){
  if(!confirm('Save this round and start a new one?'))return;
  S.rounds.push({date:new Date().toISOString(),course:course().name,scores:S.scores});
  const played=Object.keys(S.scores).length;
  ui.held=S.rounds.length-1; ui.view=played?'hna':'home';
  S.scores={};S.play=[];S.hole=0;save();render();
}
export function report(){
  const note=prompt('What was wrong? e.g. app said 140, marker said 150'); if(!note)return;
  S.log.push({time:new Date().toISOString(),course:course().name,hole:S.hole+1,note,fix:gps.fix,middle:hole().middle,shown:dist('middle')});save();alert('Saved');
}
export async function backup(){
  const text=JSON.stringify(S);
  try{if(navigator.share)await navigator.share({title:'Golf backup',text});else{await navigator.clipboard.writeText(text);alert('Copied');}}catch{}
}
export function restore(){
  const t=prompt('Paste a backup'); if(!t)return;
  try{const d=JSON.parse(t);if(!Array.isArray(d.courses))throw 0;Object.assign(S,{play:[]},d);S.courses.forEach(applyPars);ui.view=S.play.length?'play':'home';save();render();}catch{alert('That backup is not valid');}
}
export function saveName(){
  const t=$('#hcp').value.trim().replace(',','.'), none=t===''||t==='-';
  if(!none&&!(/^\d+(\.\d)?$/.test(t)&&+t<=54))return alert('Handicap is a number from 0 to 54, or - for none');
  S.name=$('#who').value.trim()||S.name;S.hcp=none?'-':t;S.club=$('#club').value.trim();S.hna=$('#hna').value.trim();ui.view='home';save();render();
}
export function addCourse(){
  const name=$('#name').value.trim(), count=+$('#count').value;
  if(!name)return alert('Type the course name');
  if(!Number.isInteger(count)||count<1||count>36)return alert('Use a whole number of holes from 1 to 36');
  if(S.courses.some(c=>c.name===name))return alert('That course is already saved');
  S.courses.push({name,count,holes:Array.from({length:count},()=>({par:4}))});applyPars(S.courses.at(-1));ui.view='courses';save();render();
}
export function saveRating(){
  const c=S.courses.find(c=>c.name===S.rounds[ui.held].course), cr=+$('#cr').value.replace(',','.'), slope=+$('#slope').value;
  if(!c)return alert('That course is no longer saved');
  if(!(cr>=50&&cr<=85&&slope>=55&&slope<=155))return alert('Course rating is about 50 to 85, slope 55 to 155');
  c.cr=cr;c.slope=slope;save();render();
}
export function copyCard(){
  const r=S.rounds[ui.held];
  navigator.clipboard?.writeText(`${r.course}, ${new Date(r.date).toLocaleDateString('en-GB')}\n`+Object.entries(r.scores).map(([h,v])=>`Hole ${+h+1}: ${v}`).join('\n')).catch(()=>{});
}
