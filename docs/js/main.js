import {$,S,ui,hole,save} from './state.js';
import {results,favRows} from './views/match.js';
import {gps,startGps,live,mark,watchTees} from './gps.js';
import {render} from './render.js';
import {loadCourses} from './coursedata.js';
import {go,step,startMatch,score,next,finish,report,backup,restore,paste,saveName,saveTee,clearTee,addCourse} from './actions.js';

// Lets iPhones show the pressed state the moment a finger lands
document.addEventListener('touchstart',()=>{},{passive:true});
const app=$('#app');
// Change the star where it sits. Nothing moves, so a slip is easy to tap back
function favourite(star){
  const name=star.dataset.f, on=!S.favs.includes(name);
  S.favs=on?[...S.favs,name]:S.favs.filter(n=>n!==name); save();
  for(const b of document.querySelectorAll('[data-f]'))if(b.dataset.f===name)b.setAttribute('aria-pressed',on);
  if(!star.closest('#favs'))$('#favs').innerHTML=favRows();
}
// Keep the screen on and restart GPS when returning to the app
let lock=null;
async function awake(){try{lock=await navigator.wakeLock?.request('screen');}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gps.fix=null;startGps();awake();live();}});
document.addEventListener('click',()=>{if(!lock||lock.released)awake();});
setInterval(live,1000);

app.addEventListener('click',e=>{
  const t=e.target.closest('[data-a],[data-v],[data-m],[data-p],[data-h],[data-c],[data-o],[data-f],[data-e]'); if(!t||gps.marking)return;
  const d=t.dataset;
  if(d.v){ui.view=d.v;ui.held=null;render();}
  else if(d.e){ui.draft[d.e]=Math.max(1,ui.draft[d.e]+ +d.d);t.parentElement.querySelector('b').textContent=ui.draft[d.e];}
  else if(d.m)mark(d.m,render); else if(d.p)paste(d.p);
  else if(d.c){ui.pick=S.courses[d.c]?.name;ui.view=ui.pick?'match':'add';render();}
  else if(d.f)favourite(t);
  else if(d.o){ui.pick=d.o;render();}
  else if(d.h){ui.view='play';go(+d.h);}
  else ({prev:()=>step(-1),nxt:()=>step(1),minus:()=>score(-1),plus:()=>score(1),save:next,finish,report,backup,restore,
    match:()=>{ui.pick=null;ui.view='match';render();},addCourse,
    editRound:()=>{ui.draft={...S.rounds[ui.held].scores};ui.view='edit';render();},
    saveRound:()=>{S.rounds[ui.held].scores=ui.draft;ui.held=null;ui.view='stats';save();render();},
    deleteRound:()=>{if(!confirm('Delete this round for good?'))return;S.rounds.splice(ui.held,1);ui.held=null;save();render();},
    closeRound:()=>{ui.held=null;render();},
    drop:()=>{const l=$('#favs');l.hidden=!l.hidden;t.setAttribute('aria-expanded',!l.hidden);},start:startMatch,cancel:()=>{ui.view='home';render();},resume:()=>{ui.view='play';render();},saveName,saveTee,clearTee,par:()=>{hole().par=hole().par%6+1;if(hole().par<3)hole().par=3;save();render();}})[d.a]();
});
app.addEventListener('input',e=>{if(e.target.id==='find')$('#results').innerHTML=results(e.target.value);});

// Press and hold a finished round. Moving the finger means scrolling, so that cancels it
let timer=null,x=0,y=0;
const stop=()=>clearTimeout(timer);
app.addEventListener('pointerdown',e=>{
  stop(); const r=e.target.closest('[data-r]'); if(!r||e.target.closest('button'))return;
  x=e.clientX;y=e.clientY;
  timer=setTimeout(()=>{ui.held=+r.dataset.r;navigator.vibrate?.(10);render();},500);
});
app.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>10)stop();});
for(const n of ['pointerup','pointercancel','scroll'])addEventListener(n,stop,{passive:true,capture:true});
app.addEventListener('contextmenu',e=>{if(e.target.closest('[data-r]'))e.preventDefault();});

watchTees(go);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
render(); startGps(); awake();
loadCourses().then(render);
