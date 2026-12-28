// Everything saved on the phone, plus small shared helpers
const KEY='golf1';
export const POINTS=['tee','front','middle','back'];
export const S={courses:[],c:0,hole:0,scores:{},rounds:[],log:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{});}catch{}
export const ui={view:'play'};
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{alert('Could not save on this phone');}};
export const course=()=>S.courses[S.c];
export const hole=()=>course().holes[S.hole];
export const $=s=>document.querySelector(s);
