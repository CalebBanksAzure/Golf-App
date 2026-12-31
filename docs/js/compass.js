// The arrow that points to the next tee, turned by the way the top of the phone is aimed
import {$} from './state.js';
import {bearing,heading,turnTo,declination} from './geo.js';

let facing=null, target=null, blocked=false;

function onTurn(e){
  const h=e.webkitCompassHeading>=0?e.webkitCompassHeading:e.absolute&&e.alpha!=null?heading(e.alpha,e.beta,e.gamma):null;
  if(h===null)return;
  // screen.orientation keeps the arrow right when the phone is turned sideways
  const now=h+(screen.orientation?.angle||0);
  // Move part of the way each time, so a shaky hand does not make the arrow jitter
  facing=facing===null?now:facing+turnTo(facing,now)*.25;
  show();
}
// Added again after permission is given, so the phone starts sending readings
function listen(){
  const type='ondeviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation';
  removeEventListener(type,onTurn);addEventListener(type,onTurn);
}
// iPhones only allow the compass when asked from a tap
export async function startCompass(){
  const ask=window.DeviceOrientationEvent?.requestPermission;
  if(ask){try{blocked=await window.DeviceOrientationEvent.requestPermission()!=='granted';}catch{blocked=true;}}
  if(!blocked)listen();
  show();
}
// Phones that need no permission send readings straight after the app is reopened
if(typeof window!=='undefined')listen();

// Where the player and the tee are. The player is null while there is no GPS.
// Phone compasses read magnetic north, so the direction to the tee is turned into a magnetic one
export function aimArrow(here,tee){target=here?bearing(here,tee)-declination(here):null;show();}
function show(){
  const el=$('#arrow'); if(!el)return;
  const ready=facing!==null&&target!==null;
  const turn=ready?turnTo(facing,target):0, ahead=ready&&Math.abs(turn)<=15;
  el.classList.toggle('waiting',!ready);
  el.classList.toggle('ahead',ahead);
  el.querySelector('svg').style.transform=`rotate(${turn}deg)`;
  const text=blocked?'Compass blocked':facing===null?'Tap for compass':target===null?'Waiting for GPS':ahead?'Straight ahead':Math.abs(turn)>=150?'Behind you':turn>0?'Turn right':'Turn left';
  const label=el.querySelector('span');
  if(label.textContent!==text)label.textContent=text;
}
