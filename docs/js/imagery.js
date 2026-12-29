// Where the aerial photo comes from: Google when a key is set in config.js, otherwise Esri
import {GOOGLE_KEY} from './config.js';
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const GOOGLE='https://tile.googleapis.com/';
let session='',expires=0,asked=0;
const credits=new Map();
export const hasGoogle=!!GOOGLE_KEY;

// Google wants one session for many tiles. If it is refused, try again in a minute and use Esri meanwhile
function start(ready){
  if(!GOOGLE_KEY||Date.now()-asked<60000)return;
  asked=Date.now();
  fetch(`${GOOGLE}v1/createSession?key=${GOOGLE_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({mapType:'satellite',language:'en-US',region:'ZA'})})
    .then(r=>r.ok?r.json():Promise.reject(r.status))
    .then(s=>{session=s.session;expires=+s.expiry*1000;ready();})
    .catch(e=>console.warn('Google photo not available:',e));
}
export function source(ready){
  if(session&&Date.now()<expires-60000)return {google:true,max:19,url:(z,x,y)=>`${GOOGLE}v1/2dtiles/${z}/${x}/${y}?session=${session}&key=${GOOGLE_KEY}`};
  start(ready);
  return {google:false,max:18,url:(z,x,y)=>`${ESRI}${z}/${y}/${x}`};
}
// Google's copyright line depends on the area shown, and has to be displayed with its photos
export function googleCredit(z,box,ready){
  const q=`zoom=${z}&north=${box.north.toFixed(3)}&south=${box.south.toFixed(3)}&east=${box.east.toFixed(3)}&west=${box.west.toFixed(3)}`;
  if(!credits.has(q)){
    credits.set(q,'');
    fetch(`${GOOGLE}tile/v1/viewport?session=${session}&key=${GOOGLE_KEY}&${q}`)
      .then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(v=>{credits.set(q,v.copyright||'');ready();})
      .catch(()=>credits.delete(q));
  }
  return `Google · ${credits.get(q)||'Imagery'}`;
}
