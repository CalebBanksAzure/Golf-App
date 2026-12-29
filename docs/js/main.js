import {$,S,ui,hole,save} from './state.js';
import {byFav} from './views/match.js';
import {gps,startGps,live,mark,watchTees} from './gps.js';
import {render} from './render.js';
import {go,step,startMatch,score,next,finish,report,backup,restore,paste,saveName,saveTee,clearTee,addCourse} from './actions.js';

// Lets iPhones show the pressed state the moment a finger lands
document.addEventListener('touchstart',()=>{},{passive:true});
const app=$('#app');
// Update the list in place, so it stays open with the same search and scroll position
function favourite(star){
  const name=star.dataset.f, on=!S.favs.includes(name), list=$('.options'), top=list.scrollTop;
  S.favs=on?[...S.favs,name]:S.favs.filter(n=>n!==name); save();
  navigator.vibrate?.(10); star.setAttribute('aria-pressed',on);
  const rows=[...list.children], before=new Map(rows.map(r=>[r,r.offsetTop]));
  list.append(...[...rows].sort((a,b)=>byFav(a.firstElementChild.dataset.o,b.firstElementChild.dataset.o)));
  list.scrollTop=top;
  // Glide each row from its old place to its new one
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const r of rows){
    const d=before.get(r)-r.offsetTop;
    if(d)r.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
  }
}
// Keep the screen on and restart GPS when returning to the app
let lock=null;
async function awake(){try{lock=await navigator.wakeLock?.request('screen');}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gps.fix=null;startGps();awake();live();}});
document.addEventListener('click',()=>{if(!lock||lock.released)awake();});
setInterval(live,1000);

app.addEventListener('click',e=>{
  const t=e.target.closest('[data-a],[data-v],[data-m],[data-p],[data-h],[data-c],[data-o],[data-f]'); if(!t||gps.marking)return;
  const d=t.dataset;
  if(d.v){ui.view=d.v;render();}
  else if(d.m)mark(d.m,render); else if(d.p)paste(d.p);
  else if(d.c){ui.pick=S.courses[d.c]?.name;ui.view=ui.pick?'match':'add';render();}
  else if(d.f)favourite(t);
  else if(d.o){ui.pick=d.o;render();}
  else if(d.h){ui.view='play';go(+d.h);}
  else ({prev:()=>step(-1),nxt:()=>step(1),minus:()=>score(-1),plus:()=>score(1),save:next,finish,report,backup,restore,
    match:()=>{ui.pick=null;ui.view='match';render();},addCourse,
    drop:()=>{const l=$('#list');l.hidden=!l.hidden;t.setAttribute('aria-expanded',!l.hidden);},start:startMatch,cancel:()=>{ui.view='home';render();},resume:()=>{ui.view='play';render();},saveName,saveTee,clearTee,par:()=>{hole().par=hole().par%6+1;if(hole().par<3)hole().par=3;save();render();}})[d.a]();
});
app.addEventListener('input',e=>{if(e.target.id!=='find')return;const q=e.target.value.toLowerCase();
  for(const b of document.querySelectorAll('[data-o]'))b.parentElement.hidden=!`${b.dataset.o} ${b.dataset.alias}`.toLowerCase().includes(q);});

watchTees(go);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
render(); startGps(); awake();
