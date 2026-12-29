import {metres,smooth,average} from './geo.js';
import {$,S,ui,hole,course,save,setPoint} from './state.js';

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
export const dist=k=>{const p=course()&&hole()[k],f=gps.fix;return p&&f&&Date.now()-f.t<20000?Math.round(metres(f,p)):'–';};

export function live(){
  const g=$('#gps'); if(!g)return;
  const {fix,marking,err}=gps;
  const age=fix?Math.round((Date.now()-fix.t)/1000):0;
  g.textContent=marking?`Stand still. ${marking.samples.length} good readings`:err||(!fix?'Searching for GPS':age>=20?`GPS is ${age}s old`:`GPS within ${Math.round(fix.acc)} m`);
  g.className='gps'+(!marking&&!err&&fix&&age<20&&fix.acc<=10?' ok':'');
  if($('#mid')){$('#mid').textContent=dist('middle');$('#front').textContent=dist('front');$('#back').textContent=dist('back');}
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
    if(ui.view!=='play'||!f||f.acc>15||!course()||S.scores[S.hole]!=null)return;
    const i=course().holes.findIndex((h,i)=>S.play.includes(i)&&h.tee&&S.scores[i]==null&&metres(f,h.tee)<25);
    if(i>=0&&i!==S.hole&&!(hole().tee&&metres(f,hole().tee)<25))go(i);
  },5000);
}
