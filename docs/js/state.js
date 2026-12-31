// Everything saved on the phone, plus small shared helpers
import {PARS,OLD_PARS,TWICE} from './clubs.js';
import {readHcp} from './scores.js';
const KEY='golf1';
export const POINTS=['tee','front','middle','back'];
export const S={courses:[],c:0,hole:0,toTee:false,play:[],scores:{},rounds:[],log:[],name:'Caleb',hcp:'-',club:'',hna:'',favs:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{});}catch{}
export const ui={view:'home'};
const GREEN=['front','middle','back'];
// Fill in real pars, without overwriting a course whose pars were already changed by hand
export function applyPars(c){
  const p=PARS[c.name]; if(!p)return;
  // Only untouched pars are filled in: all 4s, or exactly the old wrong list
  const old=c.holes.map(h=>h.par).join('')===OLD_PARS[c.name];
  if(!old&&c.holes.some(h=>h.par!==4))return;
  while(c.holes.length<p.length)c.holes.push({par:4});
  [...p].forEach((n,i)=>c.holes[i].par=+n);
  if(TWICE.includes(c.name)){
    if(c.count===9)c.count=18;
    for(let i=0;i<9;i++)for(const k of GREEN)if(c.holes[i][k])c.holes[i+9][k]??=c.holes[i][k];
  }
}
S.courses.forEach(applyPars);
// Handicaps are whole numbers. A round already under way locks the one on the profile now
export function tidyHcp(){
  S.hcp=String(readHcp(S.hcp)??'-');
  if(S.play.length)S.roundHcp??=S.hcp;
}
tidyHcp();
// Save a marked point. A green that is played twice is saved for both holes
export function setPoint(c,i,k,p){
  c.holes[i][k]=p;
  // A tee marked by hand is kept over the downloaded one
  if(k==='tee')c.holes[i].ownTee=true;
  if(TWICE.includes(c.name)&&GREEN.includes(k)&&c.holes[(i+9)%18])c.holes[(i+9)%18][k]=p;
}
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{alert('Could not save on this phone');}};
export const course=()=>S.courses[S.c];
export const hole=()=>course().holes[S.hole];
if(S.play.length&&course())ui.view='play';
// Finished rounds, oldest first, with scores scaled to 18 holes so 9 and 18 hole rounds compare
export const roundStats=()=>S.rounds.flatMap((r,i)=>{
  const e=Object.entries(r.scores), c=S.courses.find(c=>c.name===r.course);
  if(!e.length)return [];
  const total=e.reduce((a,[,v])=>a+v,0), par=e.reduce((a,[h])=>a+(c?.holes[h]?.par??4),0);
  return [{i,date:r.date,course:r.course,holes:e.length,total,score:total*18/e.length,over:(total-par)*18/e.length}];
});
// Hole numbers (from 0) for a match; "from 10 to 9" wraps round the whole course
export const holeRange=(from,to,count)=>Array.from({length:(to-from+count)%count+1},(_,i)=>(from-1+i)%count);
// While walking to the next tee, the map and distance point at it instead of the green
export function walking(){
  const c=S.courses[S.c], tee=S.toTee&&c?.holes[S.hole]?.tee; if(!tee)return null;
  const prev=S.play[S.play.indexOf(S.hole)-1];
  return {walk:true,prev,tee:c.holes[prev]?.middle||tee,middle:tee,flag:c.holes[S.hole].middle};
}
export const $=s=>document.querySelector(s);
