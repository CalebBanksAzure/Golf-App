import {metres,smooth,average} from './geo.js';
import {aimArrow} from './compass.js';
import {$,S,ui,hole,course,save,setPoint,walking} from './state.js';
import {drawMap} from './map.js';
import {shapes} from './coursedata.js';
import {mine} from './live.js';
import {paintGroup} from './views/group.js';

export const gps={fix:null,marking:null,err:''};
let watch=null;

function onFix(p){
  const n={lat:p.coords.latitude,lon:p.coords.longitude,acc:p.coords.accuracy,t:Date.now()};
  const {fix,marking}=gps;
  gps.err='';
  if(marking&&n.acc<=10) marking.samples.push(n);
  if(fix&&n.acc>25&&fix.acc<=25&&n.t-fix.t<10000) return;
  gps.fix=smooth(fix,n); live();
}
export function startGps(){
  if(!navigator.geolocation){gps.err='This phone has no location service';return;}
  if(watch!==null) navigator.geolocation.clearWatch(watch);
  watch=navigator.geolocation.watchPosition(onFix,e=>{gps.err=e.code===1?'Location is blocked. Allow it in Settings.':'Searching for GPS';live();},{enableHighAccuracy:true,maximumAge:0,timeout:15000});
}
// Front and back of the green, measured along the line from the player to its middle
function edge(f,h,k){
  const w=Math.cos(h.middle.lat*Math.PI/180), x=(h.middle.lon-f.lon)*w, y=h.middle.lat-f.lat, n=Math.hypot(x,y)||1;
  const d=h.green.map(([lat,lon])=>((lon-f.lon)*w*x+(lat-f.lat)*y)/n*111195);
  return Math.max(0,Math.round(k==='front'?Math.min(...d):Math.max(...d)));
}
export const dist=k=>{
  const h=course()&&hole(), f=gps.fix;
  if(!h||!f||Date.now()-f.t>=20000)return '–';
  if(k!=='middle'&&h.green&&h.middle)return edge(f,h,k);
  return h[k]?Math.round(metres(f,h[k])):'–';
};

// Walking to a tee shows the hole just played and the one coming up
function both(a,b){
  if(!a||!b)return b||a;
  const d={...b,also:a.green};
  for(const k of ['fairway','bunker','teebox','water','stream','wood','trees','canopy'])d[k]=[...(a[k]||[]),...(b[k]||[])];
  return d;
}
// Tapping the club button again, or changing hole, closes it
export const driveKey=()=>`${S.rounds.length}:${S.c}:${S.hole}`;
function paintDrive(here){
  const out=$('#drive'); if(!out)return;
  const open=ui.drive===driveKey();
  out.hidden=!open;$('.drive').setAttribute('aria-pressed',open);
  if(open)out.innerHTML=here?`From tee <b>${Math.round(metres(hole().tee,here))} m</b>`:'Waiting for GPS';
}

export function live(){
  paintGroup();
  const g=$('#gps'); if(!g)return;
  const {fix,marking,err}=gps;
  const age=fix?Math.round((Date.now()-fix.t)/1000):0;
  g.textContent=marking?`Stand still. ${marking.samples.length} good readings`:err||(!fix?'Searching for GPS':age>=20?`GPS is ${age}s old`:`GPS within ${Math.round(fix.acc)} m`);
  g.className='gps'+(!marking&&!err&&fix&&age<20&&fix.acc<=10?' ok':'');
  const w=walking(), here=fix&&age<20?fix:null;
  if($('#map'))drawMap($('#map'),w||hole(),here,w?both(shapes(course().name,w.prev),shapes(course().name,S.hole)):shapes(course().name,S.hole));
  if(w)aimArrow(here,w.middle);
  paintDrive(here);
  if($('#mid'))$('#mid').textContent=w?(here?Math.round(metres(here,w.middle)):'–'):dist('middle');
  if($('#front')){$('#front').textContent=dist('front');$('#back').textContent=dist('back');}
}

export function mark(k,done){
  if(gps.marking)return;
  const c=course(), i=S.hole; gps.marking={samples:[]}; live();
  setTimeout(()=>{
    const s=gps.marking.samples; gps.marking=null;
    if(s.length<3){alert('GPS not accurate enough. Stay in the open and try again.');return live();}
    setPoint(c,i,k,average(s)); save(); done();
  },10000);
}

// Jump to the hole whose unplayed tee you are standing on
export function watchTees(go){
  setInterval(()=>{
    const f=gps.fix;
    if(ui.view!=='play'||S.toTee||!f||f.acc>15||!course()||mine()[S.hole]!=null)return;
    const i=course().holes.findIndex((h,i)=>S.play.includes(i)&&h.tee&&mine()[i]==null&&metres(f,h.tee)<25);
    if(i>=0&&i!==S.hole&&!(hole().tee&&metres(f,hole().tee)<25))go(i);
  },5000);
}

// Within 20 m of the next tee, go back to measuring to the green
export function atTee(){
  const w=ui.view==='play'&&walking(), f=gps.fix;
  return !!w&&!!f&&f.acc<=25&&Date.now()-f.t<20000&&metres(f,w.middle)<=20;
}
