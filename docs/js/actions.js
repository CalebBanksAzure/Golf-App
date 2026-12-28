import {S,ui,course,hole,save} from './state.js';
import {parseCoords} from './geo.js';
import {gps,dist} from './gps.js';
import {render} from './render.js';

export function paste(k){
  const t=prompt('Paste the coordinates from Google Maps, e.g. -29.812345, 31.012345'); if(!t)return;
  const p=parseCoords(t); if(!p)return alert('Those do not look like coordinates');
  hole()[k]=p; save(); render();
}


export function go(n){S.hole=(n+course().holes.length)%course().holes.length;save();render();}
export function addCourse(n){
  const name=prompt('Course name'); if(!name)return;
  if(Object.keys(S.scores).length&&!confirm('A new course clears the unfinished card. Continue?'))return;
  S.courses.push({name,holes:Array.from({length:n},blankHole)});
  S.c=S.courses.length-1;S.hole=0;S.scores={};ui.view='setup';save();render();
}
export function score(d){const v=(S.scores[S.hole]??hole().par)+d;S.scores[S.hole]=Math.max(1,v);save();render();}
export function next(){S.scores[S.hole]??=hole().par;if(S.hole===course().holes.length-1){ui.view='card';save();render();}else go(S.hole+1);}
export function finish(){
  if(!confirm('Save this round and start a new one?'))return;
  S.rounds.push({date:new Date().toISOString(),course:course().name,scores:S.scores});
  S.scores={};S.hole=0;ui.view='play';save();render();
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
  try{const d=JSON.parse(t);if(!Array.isArray(d.courses))throw 0;Object.assign(S,d);save();render();}catch{alert('That backup is not valid');}
}
