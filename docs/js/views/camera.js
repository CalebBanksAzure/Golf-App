// Films a shot, then draws a red line through the ball's positions as tapped on the video.
// It sits over the app, so GPS and live game updates never redraw it
import {trace,onPicture} from '../tracer.js';

const LIMIT=60, STEP=.2;
let box=null, stream=null, recorder=null, url='', length=0, marks=[], frame=0, saved=null, limit=0, session=0;

const $=s=>box.querySelector(s);
const type=()=>['video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'';
const screen=(title,body,buttons)=>{
  box.innerHTML=`<p role="status">${title}</p><div class="stage">${body}</div><div class="bar">${buttons}<button data-t="close">Close</button></div>`;
};
const button=(t,label,primary)=>`<button data-t="${t}"${primary?' class="primary"':''}>${label}</button>`;

export function openCamera(){
  if(box)return;
  box=document.createElement('div');box.className='tracer';
  box.onclick=e=>{const b=e.target.closest('[data-t]');if(b)actions[b.dataset.t]();};
  document.body.append(box);live();
}
function stopStream(){stream?.getTracks().forEach(t=>t.stop());stream=null;}
// Ends anything still running, so a late camera or recording cannot come back after closing
function reset(){
  session++;cancelAnimationFrame(frame);clearTimeout(limit);
  if(recorder?.state==='recording')recorder.stop();
  recorder=null;stopStream();
  $('video')?.pause();
  if(url)URL.revokeObjectURL(url);
  url='';marks=[];saved=null;
}
async function live(){
  reset();
  const mine=session;
  screen('Opening the camera','<video muted playsinline autoplay></video>','');
  try{
    const got=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60}}});
    if(mine!==session){got.getTracks().forEach(t=>t.stop());return;}
    stream=got;
    screen('Hold still, with the ball and its flight in view','<video muted playsinline autoplay></video>',button('record','Record',true));
    $('video').srcObject=stream;
  }catch{
    if(mine===session)screen('Could not open the camera. Allow camera access and try again.','','');
  }
}
function record(){
  if(!window.MediaRecorder)return alert('This phone cannot record video in the browser');
  const mine=session, parts=[], began=performance.now();
  recorder=new MediaRecorder(stream,{mimeType:type(),videoBitsPerSecond:6e6});
  recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
  recorder.onstop=()=>{
    if(mine!==session)return;
    length=(performance.now()-began)/1000;clearTimeout(limit);stopStream();
    url=URL.createObjectURL(new Blob(parts,{type:parts[0]?.type}));mark();
  };
  recorder.start();limit=setTimeout(stop,LIMIT*1000);
  screen('Recording','<video muted playsinline autoplay></video>',button('stop','Stop',true));
  $('video').srcObject=stream;
}
function stop(){if(recorder?.state==='recording')recorder.stop();}

// The recorded clip with the line over it
function player(title,buttons,extra=''){
  screen(title,`<video muted playsinline preload="auto"></video><canvas></canvas>`,buttons);
  $('.bar').insertAdjacentHTML('beforebegin',extra);
  const video=$('video');
  video.src=url;
  video.onloadedmetadata=()=>{
    // Some phones do not know a fresh recording's length until they have looked for its end
    if(video.duration===Infinity){video.ontimeupdate=()=>{video.ontimeupdate=null;video.currentTime=0;};video.currentTime=1e7;}
    else video.currentTime=.001;
  };
  return video;
}
// The red line, with a bright dot where the ball is
function line(g,w,t){
  const pts=trace(marks,t); if(!pts.length)return;
  const size=Math.max(3,w/180);
  g.lineCap=g.lineJoin='round';
  g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x,p.y));
  g.shadowColor='#ff1f1f';g.shadowBlur=size*3;g.strokeStyle='#ff2a2a';g.lineWidth=size;g.stroke();
  const end=pts.at(-1);
  g.beginPath();g.arc(end.x,end.y,size,0,7);g.fillStyle='#fff';g.fill();
  g.shadowBlur=0;
}
function paint(dots){
  const video=$('video'), cv=$('canvas'); if(!video||!cv)return;
  if(video.videoWidth&&cv.width!==video.videoWidth){cv.width=video.videoWidth;cv.height=video.videoHeight;}
  const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
  line(g,cv.width,dots?Infinity:video.currentTime);
  if(dots)for(const m of marks){g.beginPath();g.arc(m.x,m.y,Math.max(4,cv.width/160),0,7);g.strokeStyle='#ffd100';g.lineWidth=Math.max(2,cv.width/400);g.stroke();}
  frame=requestAnimationFrame(()=>paint(dots));
}
const hint=()=>marks.length?`${marks.length} point${marks.length>1?'s':''}. Tap the ball again, or show the line`:'Slide to the hit, then tap the ball';
function mark(){
  cancelAnimationFrame(frame);
  const at=marks.length?marks.at(-1).t:0;
  const video=player(hint(),button('undo','Undo')+button('show','Show line',true),
    `<div class="scrub"><button data-t="back" aria-label="Back a moment">‹</button><input type="range" min="0" max="${length}" step="0.03" value="${at}" aria-label="Move through the video"><button data-t="on" aria-label="Forward a moment">›</button></div>`);
  video.onseeked=()=>{$('input').value=video.currentTime;};
  video.onloadeddata=()=>{if(at)video.currentTime=at;};
  $('input').oninput=e=>{video.currentTime=+e.target.value;};
  $('canvas').onpointerdown=e=>{
    const cv=e.currentTarget, r=cv.getBoundingClientRect();
    const p=video.videoWidth&&onPicture(e.clientX-r.left,e.clientY-r.top,r.width,r.height,video.videoWidth,video.videoHeight);
    if(!p)return;
    // A second tap at the same moment moves that point
    const t=video.currentTime;
    marks=[...marks.filter(m=>Math.abs(m.t-t)>.05),{t,...p}];
    $('[role=status]').textContent=hint();
    // Jump on, ready for the next tap
    video.currentTime=Math.min(length,t+STEP);
  };
  paint(true);
}
function show(){
  if(marks.length<2)return alert('Tap the ball at least twice, at different moments');
  cancelAnimationFrame(frame);
  const video=player('Your shot',button('edit','Edit')+button('replay','Replay')+button('save','Save video',true)+button('again','New shot'));
  video.onloadeddata=()=>video.play().catch(()=>{});
  paint(false);
}
// Plays the clip once more onto a canvas with the line, and records that
function save(){
  const video=$('video'), out=document.createElement('canvas');
  if(!out.captureStream||!video.videoWidth)return alert('This phone cannot save the video. Screen record the replay instead.');
  const mine=session;
  cancelAnimationFrame(frame);
  out.width=video.videoWidth;out.height=video.videoHeight;
  const g=out.getContext('2d'), parts=[];
  const draw=()=>{g.drawImage(video,0,0,out.width,out.height);line(g,out.width,video.currentTime);};
  const tick=()=>{draw();paint1();if(!video.ended)frame=requestAnimationFrame(tick);};
  // The person sees the same picture being saved
  const paint1=()=>{const cv=$('canvas');cv.getContext('2d').clearRect(0,0,cv.width,cv.height);line(cv.getContext('2d'),cv.width,video.currentTime);};
  $('.bar').innerHTML=button('close','Close');$('[role=status]').textContent='Saving, this takes as long as the clip';
  video.pause();video.onended=null;
  video.onseeked=()=>{
    video.onseeked=null;draw();
    recorder=new MediaRecorder(out.captureStream(30),{mimeType:type(),videoBitsPerSecond:6e6});
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    recorder.onstop=()=>{
      if(mine!==session)return;
      const kind=parts[0]?.type||type();
      saved=new File(parts,`golf-shot.${kind.includes('mp4')?'mp4':'webm'}`,{type:kind});
      $('[role=status]').textContent='Video ready';
      $('.bar').innerHTML=button('share','Share or download',true)+button('again','New shot')+button('close','Close');
    };
    video.onended=()=>setTimeout(()=>{if(mine===session)stop();},200);
    recorder.start();video.play().then(tick,()=>stop());
  };
  video.currentTime=0;
}
async function share(){
  if(navigator.canShare?.({files:[saved]})){
    try{await navigator.share({files:[saved]});return;}catch(e){if(e.name==='AbortError')return;}
  }
  const a=document.createElement('a'), link=URL.createObjectURL(saved);
  a.href=link;a.download=saved.name;a.click();setTimeout(()=>URL.revokeObjectURL(link),10000);
}
function close(){reset();box.remove();box=null;}
const step=d=>{const v=$('video');v.currentTime=Math.max(0,Math.min(length,v.currentTime+d));};
const actions={close,record,stop,show,save,share,again:live,edit:mark,
  undo:()=>{marks.pop();$('[role=status]').textContent=hint();},
  back:()=>step(-.05),on:()=>step(.05),
  replay:()=>{const v=$('video');v.currentTime=0;v.play();}};
