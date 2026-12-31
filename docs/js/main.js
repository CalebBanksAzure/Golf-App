import {$,S,ui,hole,save} from './state.js';
import {results,favRows} from './views/match.js';
import {gps,startGps,live,mark,watchTees,atTee,driveKey} from './gps.js';
import {render} from './render.js';
import {startCompass} from './compass.js';
import {loadCourses} from './coursedata.js';
import {sync,join,showCode,leave,keep} from './live.js';
import {paintGroup} from './views/group.js';
import {setMode,saveCard} from './views/done.js';
import {scan,stopCamera} from './scan.js';
import {openCamera} from './views/camera.js';
import {go,step,startMatch,score,next,arrived,finish,report,backup,restore,paste,saveName,addCourse,endGame} from './actions.js';

// Lets iPhones show the pressed state the moment a finger lands
document.addEventListener('touchstart',()=>{},{passive:true});
const app=$('#app');
// Redraw only where the live game shows, so typing and map screens are left alone
function redraw(changed){
  // A half-typed course card is not wiped by another player's score
  if(!changed&&ui.view==='done'&&document.activeElement?.matches('input,select'))return;
  if(changed||(['game','done','card'].includes(ui.view)&&!ui.scanning))render();
}
const failed=e=>alert(e?.message?.startsWith('That QR')?e.message:'Could not connect. Check your signal and try again.');
async function startScan(){
  ui.scanning=true;render();
  try{await scan($('#cam'),async code=>{
    ui.scanning=false;
    try{await join(code);ui.view='game';}catch(e){failed(e);}
    render();
  });}catch{ui.scanning=false;render();alert('Could not open the camera. Allow camera access and try again.');}
}
setInterval(()=>{if(!document.hidden)sync(redraw);},3000);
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
setInterval(()=>{if(atTee()){navigator.vibrate?.(30);arrived();}else live();},1000);

app.addEventListener('click',e=>{
  const t=e.target.closest('[data-a],[data-v],[data-m],[data-p],[data-h],[data-c],[data-o],[data-f],[data-e],[data-w]'); if(!t||gps.marking)return;
  const d=t.dataset;
  if(d.i)ui.held=+d.i;
  if(d.v){stopCamera();ui.scanning=false;ui.view=d.v;ui.cardOpen=false;
    // Play goes back to the round in progress, or starts a new one
    if(d.v==='play'&&!(S.play.length&&S.courses[S.c])){ui.pick=null;ui.view='match';}ui.held=null;render();}
  else if(d.e){ui.draft[d.e]=Math.max(1,ui.draft[d.e]+ +d.d);t.parentElement.querySelector('b').textContent=ui.draft[d.e];}
  else if(d.w){ui.who=d.w;paintGroup();}
  else if(d.m)mark(d.m,render); else if(d.p)paste(d.p);
  else if(d.c){ui.pick=S.courses[d.c]?.name;ui.view=ui.pick?'match':'add';render();}
  else if(d.f)favourite(t);
  else if(d.o){ui.pick=d.o;render();}
  else if(d.h){ui.view='play';go(+d.h);}
  else ({prev:()=>step(-1),nxt:()=>step(1),minus:()=>score(-1),plus:()=>score(1),save:()=>{startCompass();next();},compass:startCompass,arrived,camera:openCamera,drive:()=>{ui.drive=ui.drive===driveKey()?null:driveKey();live();},finish,report,backup,restore,
    match:()=>{ui.pick=null;ui.view='match';render();},addCourse,
    editRound:()=>{ui.draft={...S.rounds[ui.held].scores};ui.view='edit';render();},
    saveRound:()=>{Object.assign(S.rounds[ui.held],{scores:ui.draft,locked:true});ui.held=null;ui.view='stats';save();render();},
    deleteRound:()=>{if(!confirm('Delete this round for good?')){ui.held=null;return;}S.rounds.splice(ui.held,1);ui.held=null;save();render();},
    mode:()=>setMode(t),saveCard,cardToggle:()=>{ui.cardOpen=!t.parentElement.open;},
    endGame,scan:startScan,stopScan:()=>{stopCamera();ui.scanning=false;render();},
    showCode:async()=>{try{await showCode();}catch(e){failed(e);}render();},
    leaveGame:()=>{if(S.live?.state==='live'&&!S.live.finished&&!confirm(S.live.role==='host'?'End the live game for everyone?':'Leave this game?'))return;keep();save();leave();render();},
    drop:()=>{const l=$('#favs');l.hidden=!l.hidden;t.setAttribute('aria-expanded',!l.hidden);},start:startMatch,cancel:()=>{ui.view='home';render();},resume:()=>{ui.view='play';render();},saveName,par:()=>{hole().par=hole().par%6+1;if(hole().par<3)hole().par=3;save();render();}})[d.a]();
});
app.addEventListener('input',e=>{if(e.target.id==='find')$('#results').innerHTML=results(e.target.value);});

watchTees(go);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
render(); startGps(); awake();
loadCourses().then(render);
