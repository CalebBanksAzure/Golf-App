import {$,S,ui,hole,save} from './state.js';
import {gps,startGps,live,mark,watchTees} from './gps.js';
import {render} from './render.js';
import {go,score,next,finish,report,backup,restore,paste,addCourse} from './actions.js';

const app=$('#app');
// Keep the screen on and restart GPS when returning to the app
let lock=null;
async function awake(){try{lock=await navigator.wakeLock?.request('screen');}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){gps.fix=null;startGps();awake();live();}});
document.addEventListener('click',()=>{if(!lock||lock.released)awake();});
setInterval(live,1000);

app.addEventListener('click',e=>{
  const t=e.target.closest('[data-a],[data-v],[data-m],[data-p],[data-h]'); if(!t||gps.marking)return;
  const d=t.dataset;
  if(d.v){ui.view=d.v;render();}
  else if(d.m)mark(d.m,render); else if(d.p)paste(d.p);
  else if(d.h){ui.view='play';go(+d.h);}
  else ({prev:()=>go(S.hole-1),nxt:()=>go(S.hole+1),minus:()=>score(-1),plus:()=>score(1),save:next,finish,report,backup,restore,
    c18:()=>addCourse(18),c9:()=>addCourse(9),par:()=>{hole().par=hole().par%6+1;if(hole().par<3)hole().par=3;save();render();}})[d.a]();
});
app.addEventListener('change',e=>{if(e.target.id==='pick'){if(Object.keys(S.scores).length&&!confirm('Switching course clears the unfinished card. Continue?'))return render();S.c=+e.target.value;S.hole=0;S.scores={};save();render();}});

watchTees(go);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
render(); startGps(); awake();
