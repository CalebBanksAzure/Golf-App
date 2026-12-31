import {S,ui,course,hole,save,holeRange,setPoint,applyPars,tidyHcp,$} from './state.js';
import {parseCoords} from './geo.js';
import {gps,dist} from './gps.js';
import {render} from './render.js';
import {shareMatch,finishLive,leave,inGame,grouped,enter,mine,cards,card,players} from './live.js';

export function paste(k){
  const t=prompt('Paste the coordinates from Google Maps, e.g. -29.812345, 31.012345'); if(!t)return;
  const p=parseCoords(t); if(!p)return alert('Those do not look like coordinates');
  setPoint(course(),S.hole,k,p); save(); render();
}


export function go(i){S.hole=i;ui.who=null;S.toTee=false;save();render();}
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
  S.play=holeRange(from,to,count);S.hole=S.play[0];S.scores={};S.toTee=false;S.roundHcp=S.hcp;ui.view='play';shareMatch(course());save();render();
}
export function score(d){
  if(grouped())enter(d,hole().par);
  else S.scores[S.hole]=Math.max(1,(mine()[S.hole]??hole().par)+d);
  save();render();
}
export function next(){
  // In a group game a hole stays blank until someone enters it, so par is never filled in as my own word
  if(!grouped())S.scores[S.hole]??=mine()[S.hole]??hole().par;
  if(S.hole===S.play.at(-1)){ui.view='card';save();render();return;}
  step(1);
  if(hole().tee){S.toTee=true;save();render();}
}
export function arrived(){S.toTee=false;save();render();}
// Drops the unfinished card. Nothing is added to past rounds
export function endGame(){if(S.live&&!S.live.finished)leave();S.scores={};S.play=[];S.hole=0;S.toTee=false;ui.view='home';save();render();}
// Lists who is still missing which holes in a group game
function missing(){
  if(!grouped())return '';
  return players().map(p=>{
    const have=card(p.id), gaps=S.play.filter(h=>have[h]==null).map(h=>h+1);
    return gaps.length?`${p.id===S.live.id?'You':p.name}: hole ${gaps.join(', ')}\n`:'';
  }).join('');
}
export function finish(){
  const gaps=missing();
  if(!confirm(gaps?`No score yet for:\n${gaps}\nSave this round anyway?`:'Save this round and start a new one?'))return;
  const typed=S.scores;
  S.rounds.push({date:new Date().toISOString(),course:course().name,scores:mine(),hcp:S.roundHcp??S.hcp});
  const round=S.rounds.at(-1);
  if(inGame())round.others=cards();
  finishLive(round,typed);
  // A card with no scores has nothing to show
  ui.held=S.rounds.length-1; ui.view=Object.keys(round.scores).length?'done':'home';
  S.scores={};S.play=[];S.hole=0;S.toTee=false;save();render();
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
  try{const d=JSON.parse(t);if(!Array.isArray(d.courses))throw 0;Object.assign(S,{play:[],roundHcp:undefined},d);S.courses.forEach(applyPars);tidyHcp();ui.view=S.play.length?'play':'home';save();render();}catch{alert('That backup is not valid');}
}
export function saveName(){
  const t=$('#hcp').value.trim(), none=t===''||t==='-';
  if(!none&&!(/^\d+$/.test(t)&&+t<=54))return alert('Handicap is a whole number from 0 to 54. Leave it empty for none');
  S.name=$('#who').value.trim()||S.name;S.hcp=none?'-':String(+t);S.club=$('#club').value.trim();S.hna=$('#hna').value.trim();ui.view='home';save();render();
}
export function addCourse(){
  const name=$('#name').value.trim(), count=+$('#count').value;
  if(!name)return alert('Type the course name');
  if(!Number.isInteger(count)||count<1||count>36)return alert('Use a whole number of holes from 1 to 36');
  if(S.courses.some(c=>c.name===name))return alert('That course is already saved');
  S.courses.push({name,count,holes:Array.from({length:count},()=>({par:4}))});applyPars(S.courses.at(-1));ui.view='courses';save();render();
}
