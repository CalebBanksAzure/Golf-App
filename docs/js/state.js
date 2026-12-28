// Everything saved on the phone, plus small shared helpers
const KEY='golf1';
export const POINTS=['tee','front','middle','back'];
export const S={courses:[],c:0,hole:0,play:[],scores:{},rounds:[],log:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{});}catch{}
export const ui={view:'home'};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{alert('Could not save on this phone');}};
export const course=()=>S.courses[S.c];
export const hole=()=>course().holes[S.hole];
if(S.play.length&&course())ui.view='play';
// Hole numbers (from 0) for a match; "from 10 to 9" wraps round the whole course
export const holeRange=(from,to,count)=>Array.from({length:(to-from+count)%count+1},(_,i)=>(from-1+i)%count);
export const $=s=>document.querySelector(s);
