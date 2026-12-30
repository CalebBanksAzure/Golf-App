// Aerial or drawn view of the current hole, turned so the green is always at the top
import {metres,world,fromWorld} from './geo.js';
import {drawHole,flag,teeMarkers} from './art.js';
import {source,photoFailed,hasMapTiler,LOGO} from './imagery.js';
const tiles=new Map(), broken=new Set();
// Painting a hole is the slow part, so the last few paintings are kept
const painted=new Map();
function painting(key,W,H,paint){
  let c=painted.get(key);
  if(c)painted.delete(key);
  else{c=document.createElement('canvas');c.width=W;c.height=H;paint(c.getContext('2d'));}
  painted.set(key,c);
  if(painted.size>4)painted.delete(painted.keys().next().value);
  return c;
}
// Opens on MapTiler's photo when there is a key, otherwise on the drawn map. ◐ switches until reopened
let style=hasMapTiler?'photo':'drawn';
let again=null;
// Turns screen positions into places and back, as of the last drawing
let onScreen=null;
// How far the person has zoomed and dragged, and their lay-up point. Starts again on each new hole
const view={hole:'',zoom:1,x:0,y:0,layup:null};
function zoomAt(cv,k,cx,cy){
  const zoom=Math.max(.6,Math.min(6,view.zoom*k)), by=zoom/view.zoom, ax=cv.width/2+view.x, ay=cv.height*.38+view.y;
  view.x=cx+(ax-cx)*by-cv.width/2;view.y=cy+(ay-cy)*by-cv.height*.38;view.zoom=zoom;
}
// A tap puts the lay-up point there. Tapping the point again takes it away
function aim([x,y],ratio){
  if(!onScreen)return;
  const old=view.layup&&onScreen.screen(view.layup);
  view.layup=old&&Math.hypot(x-old[0],y-old[1])<28*ratio?null:onScreen.place(x,y);
}
// Tap for a lay-up point, pinch or use the buttons to zoom, drag with one finger to look around
function controls(cv){
  const down=new Map(), ratio=()=>cv.width/cv.clientWidth;
  const at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*ratio(),(e.clientY-r.top)*ratio()];};
  // Where the finger landed, for as long as it can still count as a tap
  let tap=null;
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down.set(e.pointerId,at(e));tap=down.size===1?at(e):null;};
  cv.onpointerup=e=>{down.delete(e.pointerId);if(tap){tap=null;aim(at(e),ratio());again();}};
  cv.onpointercancel=e=>{down.delete(e.pointerId);tap=null;};
  cv.onpointermove=e=>{
    const old=down.get(e.pointerId);if(!old)return;
    const now=at(e), other=[...down].find(([id])=>id!==e.pointerId)?.[1];
    down.set(e.pointerId,now);
    if(tap&&Math.hypot(now[0]-tap[0],now[1]-tap[1])>10*ratio())tap=null;
    if(other){
      const was=Math.hypot(old[0]-other[0],old[1]-other[1]), is=Math.hypot(now[0]-other[0],now[1]-other[1]);
      if(was&&is)zoomAt(cv,is/was,(now[0]+other[0])/2,(now[1]+other[1])/2);
      view.x+=(now[0]-old[0])/2;view.y+=(now[1]-old[1])/2;
    }else{view.x+=now[0]-old[0];view.y+=now[1]-old[1];}
    again();
  };
  for(const b of cv.parentElement.querySelectorAll('[data-z]'))b.onclick=()=>{
    if(b.dataset.z==='style'){style=style==='drawn'?'photo':'drawn';}
    else if(b.dataset.z==='reset'){view.zoom=1;view.x=view.y=0;}
    else zoomAt(cv,b.dataset.z==='in'?1.5:1/1.5,cv.width/2,cv.height/2);
    again();
  };
}
function tile(url){
  let img=tiles.get(url);
  if(!img){
    img=new Image();
    // Keeps Esri's saved copies small, and lets MapTiler check which site is asking
    img.crossOrigin='anonymous';
    img.onload=()=>{broken.delete(url);again?.();};img.onerror=()=>{broken.add(url);photoFailed(url);again?.();setTimeout(()=>tiles.delete(url),5000);};
    img.src=url;tiles.set(url,img);
    if(tiles.size>150)tiles.delete(tiles.keys().next().value);
  }
  return img.complete&&img.naturalWidth?img:null;
}
let shownHole='', waiting=0;
export function drawMap(cv,h,fix,d){
  again=()=>{cv.dataset.key='';if(cv.isConnected)drawMap(cv,h,fix,d);};
  if(!cv.onpointerdown)controls(cv);
  clearTimeout(waiting);
  const next=`${h.middle?.lat},${h.middle?.lon}`;
  if(next===shownHole)return draw(cv,h,fix,d);
  // A new hole waits a moment, so the buttons answer at once and tapping through holes only draws the last one
  waiting=setTimeout(()=>{if(cv.isConnected){shownHole=next;draw(cv,h,fix,d);}},120);
}
function draw(cv,h,fix,d){
  const dpr=Math.min(devicePixelRatio||1,2), W=Math.round(cv.clientWidth*dpr), H=Math.round(cv.clientHeight*dpr);
  if(!W||!H||!h.tee||!h.middle)return;
  const name=`${h.middle?.lat},${h.middle?.lon}`;
  if(view.hole!==name){view.hole=name;view.zoom=1;view.x=view.y=0;view.layup=null;}
  // Only follow the player while they are on this hole
  const on=fix&&(h.walk||metres(fix,h.middle)<metres(h.tee,h.middle)+120);
  const from=on?fix:h.tee;
  const key=[W,H,from.lat.toFixed(5),from.lon.toFixed(5),h.middle.lat,!!on,view.zoom,view.x,view.y,view.layup?.lat,view.layup?.lon,style,!!d?.line,!!h.walk,h.flag?.lat].join();
  if(cv.dataset.key===key)return;
  cv.dataset.key=key;cv.width=W;cv.height=H;
  const g=cv.getContext('2d'), m=world(h.middle), f=world(from);
  // Walking to a tee keeps the same way up as the hole itself: its green at the top, its tee near the bottom
  const up=h.walk&&h.flag;
  const m2=up?world(h.flag):m, f2=up?world(h.middle):f;
  // Never zoom in closer than about 70 m, or the picture turns to mush
  const min=70/(40075016*Math.cos(h.middle.lat*Math.PI/180)/256);
  // Following the player moves in small steps, so most GPS updates can reuse the painting
  const follow=on&&!up, far=Math.max(Math.hypot(m2.x-f2.x,m2.y-f2.y),min);
  const length=follow?1.08**Math.round(Math.log(far)/Math.log(1.08)):far;
  let scale=H*(up?.45:.5)/length*view.zoom;
  const exact=-Math.PI/2-Math.atan2(m2.y-f2.y,m2.x-f2.x), step=Math.PI/60;
  const turn=follow?Math.round(exact/step)*step:exact, c=Math.cos(turn), s=Math.sin(turn);
  let ax=W/2+view.x, ay=H*.38+view.y;
  if(up){
    // Hold the tee still, and zoom out until the player is on the screen too
    const dx=f.x-f2.x, dy=f.y-f2.y, px=dx*c-dy*s, py=dx*s+dy*c, ty=H*.65;
    for(let n=0;n<20&&(Math.abs(px*scale)>W*.4||ty+py*scale>H*.92||ty+py*scale<H*.08);n++)scale*=.85;
    // m is where the screen is anchored: move from the tee to it
    const tx=(f2.x-m.x)*scale, tz=(f2.y-m.y)*scale;
    ax-=tx*c-tz*s; ay=ty+view.y-(tx*s+tz*c);
  }
  const screen=p=>{const q=world(p),x=(q.x-m.x)*scale,y=(q.y-m.y)*scale;return [ax+x*c-y*s,ay+x*s+y*c];};
  const place=(x,y)=>{const dx=x-ax,dy=y-ay;return fromWorld({x:m.x+(dx*c+dy*s)/scale,y:m.y+(dy*c-dx*s)/scale});};
  onScreen={screen,place};
  // Course files made before the drawn map have no shapes, so they stay on satellite
  const drawn=style==='drawn'&&!!d?.line;
  const credit=cv.parentElement.querySelector('.credit');
  const photo=drawn?null:source(), box=cv.parentElement;
  credit.textContent=photo?photo.credit:'Map © OpenStreetMap';
  // MapTiler's free plan asks for its logo on the map
  let logo=box.querySelector('.maplogo');
  if(photo?.maptiler&&!logo){logo=new Image();logo.src=LOGO;logo.alt='MapTiler';logo.className='maplogo';box.append(logo);}
  if(logo)logo.hidden=!photo?.maptiler;
  // The drawn map also goes under the photo, so there is still a map without signal
  const underlay=()=>{
    if(!d?.line)return;
    const key=[name,!!h.walk,W,H,scale.toPrecision(5),Math.round(ax),Math.round(ay),turn.toFixed(3)].join();
    g.drawImage(painting(key,W,H,p=>drawHole(p,d,screen,scale/(40075016*Math.cos(h.middle.lat*Math.PI/180)/256),W,H,turn)),0,0);
  };
  if(drawn)underlay();
  else{
    const z=Math.max(14,Math.min(photo.max,Math.round(Math.log2(scale)))), size=256/2**z;
    const corners=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>{const dx=x-ax,dy=y-ay;return [m.x+(dx*c+dy*s)/scale,m.y+(dy*c-dx*s)/scale];});
    const range=i=>{const v=corners.map(p=>p[i]);return [Math.floor(Math.min(...v)/size),Math.floor(Math.max(...v)/size)];};
    const [x0,x1]=range(0),[y0,y1]=range(1);
    const wanted=[];
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)wanted.push([x,y,photo.url(z,x,y)]);
    // Only paint the drawn hole under the photo when pictures are failing, for example with no signal
    if(wanted.some(([,,url])=>broken.has(url)))underlay();
    else{g.fillStyle='#4a5a32';g.fillRect(0,0,W,H);}
    g.setTransform(c,s,-s,c,ax,ay);
    // A little brighter and richer, so the fairways stand out in sunlight
    g.filter='saturate(1.15) contrast(1.05) brightness(1.08)';
    for(const [x,y,url] of wanted){
      const img=tile(url);
      if(img)g.drawImage(img,(x*size-m.x)*scale,(y*size-m.y)*scale,size*scale+1,size*scale+1);
    }
  }
  g.setTransform(1,0,0,1,0,0);g.filter='none';g.lineWidth=2*dpr;g.strokeStyle='#fff';
  // Drawn map only: the tee being walked to, or the tee of this hole, facing down the fairway
  const tee=drawn&&(h.walk?h.middle:h.tee);
  if(tee){
    const down=d.line[1];
    teeMarkers(g,screen(tee),screen({lat:down[0],lon:down[1]}),scale/(40075016*Math.cos(h.middle.lat*Math.PI/180)/256),dpr);
    g.lineWidth=2*dpr;g.strokeStyle='#fff';
  }
  const path=pts=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...screen(p)));g.stroke();};
  if(h.green&&!drawn)path(h.green.map(([lat,lon])=>({lat,lon})));
  const layup=view.layup;
  path(layup?[from,layup,h.middle]:[from,h.middle]);
  const dot=(p,r,colour)=>{g.beginPath();g.arc(...screen(p),r*dpr,0,7);g.fillStyle=colour;g.fill();g.stroke();};
  if(up)flag(g,...screen(h.flag),dpr);
  if(h.walk&&drawn){
    // The label sits above the tee, so both markers stay visible
    const [x,y]=screen(h.middle);
    g.beginPath();g.arc(x,y-30*dpr,11*dpr,0,7);g.fillStyle='#ffd100';g.fill();g.stroke();
    g.fillStyle='#000';g.font=`800 ${13*dpr}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('T',x,y-30*dpr);
  }else if(h.walk){
    // The next tee gets a yellow T instead of the flag
    dot(h.middle,11,'#ffd100');g.fillStyle='#000';g.font=`800 ${13*dpr}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('T',...screen(h.middle));
  }else flag(g,...screen(h.middle),dpr);
  if(on||!drawn)dot(from,7,on?'#2f8cff':'#fff');
  if(!layup)return;
  dot(layup,8,'#ffd100');
  g.font=`700 ${14*dpr}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';
  // The distance for each part of the shot, written halfway along its line
  const label=(a,b,back,ink)=>{
    const [x1,y1]=screen(a),[x2,y2]=screen(b),text=`${Math.round(metres(a,b))} m`;
    const w=g.measureText(text).width+16*dpr,t=24*dpr;
    // On a very short part it sits beside the line, so the points stay visible
    const x=(x1+x2)/2+(Math.hypot(x2-x1,y2-y1)<50*dpr?w/2+12*dpr:0),y=(y1+y2)/2;
    g.beginPath();g.rect(x-w/2,y-t/2,w,t);g.fillStyle=back;g.fill();g.stroke();
    g.fillStyle=ink;g.fillText(text,x,y);
  };
  label(from,layup,'#ffd100','#000');
  label(layup,h.middle,'rgba(3,13,11,.85)','#fff');
}
