import {$,S,ui,hole,save} from './state.js';
import {gps,startGps,live,mark,watchTees} from './gps.js';
import {render} from './render.js';
import {go,step,startMatch,score,next,finish,report,backup,restore,paste,saveName,saveTee,clearTee} from './actions.js';

const app=$('#app');
// Keep the screen on and restart GPS when returning to the app
let lock=null;
async function awake(){try{lock=await navigator.wakeLock?.request('screen');}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gps.fix=null;startGps();awake();live();}});
document.addEventListener('click',()=>{if(!lock||lock.released)awake();});
setInterval(live,1000);

app.addEventListener('click',e=>{
  const t=e.target.closest('[data-a],[data-v],[data-m],[data-p],[data-h],[data-c]'); if(!t||gps.marking)return;
  const d=t.dataset;
  if(d.v){ui.view=d.v;render();}
  else if(d.m)mark(d.m,render); else if(d.p)paste(d.p);
  else if(d.c){ui.view='match';render(+d.c);}
  else if(d.h){ui.view='play';go(+d.h);}
  else ({prev:()=>step(-1),nxt:()=>step(1),minus:()=>score(-1),plus:()=>score(1),save:next,finish,report,backup,restore,
    match:()=>{ui.view='match';render();},start:startMatch,cancel:()=>{ui.view='home';render();},resume:()=>{ui.view='play';render();},saveName,saveTee,clearTee,par:()=>{hole().par=hole().par%6+1;if(hole().par<3)hole().par=3;save();render();}})[d.a]();
});
app.addEventListener('change',e=>{if(e.target.id==='pick')render(+e.target.value);});

watchTees(go);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
render(); startGps(); awake();
