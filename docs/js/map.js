// Satellite view of the current hole, turned so the green is always at the top
import {metres} from './geo.js';
const URL_='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
const tiles=new Map();
let style='drawn';
try{style=localStorage.getItem('golfmap')||style;}catch{}
let again=null;
// How far the person has zoomed and dragged. Starts again on each new hole
const view={hole:'',zoom:1,x:0,y:0};
function zoomAt(cv,k,cx,cy){
  const zoom=Math.max(.6,Math.min(6,view.zoom*k)), by=zoom/view.zoom, ax=cv.width/2+view.x, ay=cv.height*.38+view.y;
  view.x=cx+(ax-cx)*by-cv.width/2;view.y=cy+(ay-cy)*by-cv.height*.38;view.zoom=zoom;
}
// Pinch or use the buttons to zoom, drag with one finger to look around
function controls(cv){
  const down=new Map(), ratio=()=>cv.width/cv.clientWidth;
  const at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*ratio(),(e.clientY-r.top)*ratio()];};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down.set(e.pointerId,at(e));};
  cv.onpointerup=cv.onpointercancel=e=>down.delete(e.pointerId);
  cv.onpointermove=e=>{
    const old=down.get(e.pointerId);if(!old)return;
    const now=at(e), other=[...down].find(([id])=>id!==e.pointerId)?.[1];
    down.set(e.pointerId,now);
    if(other){
      const was=Math.hypot(old[0]-other[0],old[1]-other[1]), is=Math.hypot(now[0]-other[0],now[1]-other[1]);
      if(was&&is)zoomAt(cv,is/was,(now[0]+other[0])/2,(now[1]+other[1])/2);
      view.x+=(now[0]-old[0])/2;view.y+=(now[1]-old[1])/2;
    }else{view.x+=now[0]-old[0];view.y+=now[1]-old[1];}
    again();
  };
  for(const b of cv.parentElement.querySelectorAll('[data-z]'))b.onclick=()=>{
    if(b.dataset.z==='style'){style=style==='drawn'?'photo':'drawn';try{localStorage.setItem('golfmap',style);}catch{}}
    else if(b.dataset.z==='reset'){view.zoom=1;view.x=view.y=0;}
    else zoomAt(cv,b.dataset.z==='in'?1.5:1/1.5,cv.width/2,cv.height/2);
    again();
  };
}
const world=p=>{const s=Math.sin(p.lat*Math.PI/180);return {x:(p.lon+180)/360*256,y:(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256};};
function tile(path){
  let img=tiles.get(path);
  if(!img){
    img=new Image();img.crossOrigin='anonymous';
    img.onload=()=>again?.();img.onerror=()=>setTimeout(()=>tiles.delete(path),5000);
    img.src=URL_+path;tiles.set(path,img);
    if(tiles.size>150)tiles.delete(tiles.keys().next().value);
  }
  return img.complete&&img.naturalWidth?img:null;
}
// Our own picture of the hole, drawn from the mapped shapes. px is pixels per metre
function drawHole(g,d,screen,px,W,H){
  const trace=(pts,close)=>{g.beginPath();pts.forEach(([lat,lon],i)=>g[i?'lineTo':'moveTo'](...screen({lat,lon})));if(close)g.closePath();};
  const fill=(list,colour,edge,width=1)=>{for(const o of list){trace(o,true);g.fillStyle=colour;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=width*px;g.stroke();}}};
  g.lineCap=g.lineJoin='round';
  g.fillStyle='#173d22';g.fillRect(0,0,W,H);
  trace(d.line);g.strokeStyle='#245a2c';g.lineWidth=60*px;g.stroke();
  fill(d.wood,'#0f2c18','#12331c',3);
  fill(d.water,'#2f7fc1','#8cc4e8');
  for(const o of d.stream){trace(o);g.strokeStyle='#2f7fc1';g.lineWidth=3*px;g.stroke();}
  // Fairways with mowing stripes
  fill(d.fairway,'#4f9a3d','#3b7d31',3);
  for(const o of d.fairway){
    g.save();trace(o,true);g.clip();g.fillStyle='rgba(255,255,255,.07)';
    for(let y=0;y<H;y+=24*px)g.fillRect(0,y,W,12*px);
    g.restore();
  }
  fill(d.teebox,'#6cb553','#3b7d31');
  if(d.green)fill([d.green],'#8ed66a','#4f9a3d',3);
  fill(d.bunker,'#e8d49a','#bfa76a');
  for(const [lat,lon] of d.trees){
    const [x,y]=screen({lat,lon});
    g.beginPath();g.arc(x,y,4*px,0,7);g.fillStyle='#0e3319';g.fill();
    g.beginPath();g.arc(x-px,y-px,2.5*px,0,7);g.fillStyle='#1d5229';g.fill();
  }
}
export function drawMap(cv,h,fix,d){
  again=()=>{cv.dataset.key='';if(cv.isConnected)drawMap(cv,h,fix,d);};
  if(!cv.onpointerdown)controls(cv);
  const dpr=Math.min(devicePixelRatio||1,2), W=Math.round(cv.clientWidth*dpr), H=Math.round(cv.clientHeight*dpr);
  if(!W||!H||!h.tee||!h.middle)return;
  const name=`${h.middle?.lat},${h.middle?.lon}`;
  if(view.hole!==name){view.hole=name;view.zoom=1;view.x=view.y=0;}
  // Only follow the player while they are on this hole
  const on=fix&&metres(fix,h.middle)<metres(h.tee,h.middle)+120;
  const from=on?fix:h.tee;
  const key=[W,H,from.lat.toFixed(5),from.lon.toFixed(5),h.middle.lat,!!on,view.zoom,view.x,view.y,style,!!d?.line].join();
  if(cv.dataset.key===key)return;
  cv.dataset.key=key;cv.width=W;cv.height=H;
  const g=cv.getContext('2d'), m=world(h.middle), f=world(from);
  // Never zoom in closer than about 70 m, or the picture turns to mush
  const min=70/(40075016*Math.cos(h.middle.lat*Math.PI/180)/256);
  const scale=H*.5/Math.max(Math.hypot(m.x-f.x,m.y-f.y),min)*view.zoom;
  const turn=-Math.PI/2-Math.atan2(m.y-f.y,m.x-f.x), c=Math.cos(turn), s=Math.sin(turn);
  const ax=W/2+view.x, ay=H*.38+view.y;
  const screen=p=>{const q=world(p),x=(q.x-m.x)*scale,y=(q.y-m.y)*scale;return [ax+x*c-y*s,ay+x*s+y*c];};
  // Course files made before the drawn map have no shapes, so they stay on satellite
  const drawn=style==='drawn'&&!!d?.line;
  cv.parentElement.querySelector('.credit').textContent=drawn?'Map © OpenStreetMap':'Imagery © Esri · Map © OpenStreetMap';
  if(drawn)drawHole(g,d,screen,scale/(40075016*Math.cos(h.middle.lat*Math.PI/180)/256),W,H);
  else{
    const z=Math.max(14,Math.min(18,Math.round(Math.log2(scale/dpr)))), size=256/2**z;
    const corners=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>{const dx=x-ax,dy=y-ay;return [m.x+(dx*c+dy*s)/scale,m.y+(dy*c-dx*s)/scale];});
    const range=i=>{const v=corners.map(p=>p[i]);return [Math.floor(Math.min(...v)/size),Math.floor(Math.max(...v)/size)];};
    const [x0,x1]=range(0),[y0,y1]=range(1);
    g.setTransform(c,s,-s,c,ax,ay);
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
      const img=tile(`${z}/${y}/${x}`);
      if(img)g.drawImage(img,(x*size-m.x)*scale,(y*size-m.y)*scale,size*scale+1,size*scale+1);
    }
  }
  g.setTransform(1,0,0,1,0,0);g.lineWidth=2*dpr;g.strokeStyle='#fff';
  const path=pts=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...screen(p)));g.stroke();};
  if(h.green&&!drawn)path(h.green.map(([lat,lon])=>({lat,lon})));
  path([from,h.middle]);
  const dot=(p,r,colour)=>{g.beginPath();g.arc(...screen(p),r*dpr,0,7);g.fillStyle=colour;g.fill();g.stroke();};
  dot(h.middle,5,'#ff4d3d');
  dot(from,7,on?'#2f8cff':'#fff');
}
