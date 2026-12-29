// Where the aerial photo comes from: MapTiler when a key is set in config.js, otherwise Esri
import {MAPTILER_KEY} from './config.js';
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const MAPTILER='https://api.maptiler.com/';
let failed=0;
export const hasMapTiler=!!MAPTILER_KEY;
export const LOGO=MAPTILER+'resources/logo.svg';

// A wrong key or a used-up free month shows as failed pictures, so use Esri for a minute and try again
export const photoFailed=url=>{if(url.startsWith(MAPTILER))failed=Date.now();};
export function source(){
  if(hasMapTiler&&Date.now()-failed>60000)return {
    maptiler:true,max:19,credit:'© MapTiler © OpenStreetMap contributors',
    url:(z,x,y)=>`${MAPTILER}tiles/satellite-v2/${z}/${x}/${y}.jpg?key=${MAPTILER_KEY}`};
  return {maptiler:false,max:18,credit:'Imagery © Esri · Map © OpenStreetMap',url:(z,x,y)=>`${ESRI}${z}/${y}/${x}`};
}
