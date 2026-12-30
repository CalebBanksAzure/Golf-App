// Live game: two phones share one match through Firebase. The state is saved on the phone and resent until it arrives
import {S,ui,save,applyPars} from './state.js';
import {LIVE_DB} from './config.js';

export const ready=()=>!!LIVE_DB;
const url=path=>`${LIVE_DB.replace(/\/$/,'')}/games/${path}.json`;
async function call(path,method='GET',body){
  const r=await fetch(url(path),{method,cache:'no-store',signal:AbortSignal.timeout(6000),body:body&&JSON.stringify(body)});
  if(!r.ok)throw new Error(r.status);
  return r.json();
}
// Only the first name leaves the phone
const myName=()=>S.name.trim().split(/\s+/)[0];
const pack=scores=>Object.fromEntries(Object.entries(scores).map(([h,v])=>['h'+h,v]));
const unpack=scores=>Object.fromEntries(Object.entries(scores||{}).map(([k,v])=>[+k.slice(1),Number(v)]));
export const liveDot=()=>!!S.live&&!(S.live.finished&&S.live.other?.done);
const busy=()=>Object.keys(S.scores).length&&!confirm('This clears the unfinished card. Continue?');

// The phone that shows the QR code joins the match of the phone that scans it
export async function showCode(){
  if(busy())return false;
  const code=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
  await call(`${code}/guest`,'PATCH',{name:myName()});
  S.scores={};S.play=[];S.live={code,role:'guest',state:'qr'};save();
  return true;
}
export async function join(code){
  const game=await call(code);
  if(!game?.guest||game.host||game.ended)throw new Error('That QR code is no longer open');
  await call(`${code}/host`,'PATCH',{name:myName()});
  S.live={code,role:'host',state:'joined',other:{name:game.guest.name,scores:{}}};save();
}
// The scanner has pressed Start: remember the match so it can be sent
export function shareMatch(c){
  if(!S.live)return;
  if(S.live.role!=='host'||S.live.state!=='joined'){leave();return;}
  S.live.match={course:c.name,count:c.count,play:S.play,pars:c.holes.slice(0,c.count).map(h=>h.par)};
  S.live.state='live';S.live.date=null;save();
}
// My card is saved: keep following the partner until the game is closed
export function finishLive(round){
  if(S.live?.state!=='live'||S.live.finished)return;
  Object.assign(S.live,{finished:true,mine:round.scores,date:round.date});
  if(S.live.other)round.partner={name:S.live.other.name,scores:S.live.other.scores};
}
export function leave(){
  const l=S.live;if(!l)return;
  // Leaving before finishing ends the match for both phones
  if(!l.finished)call(l.code,'PATCH',{ended:true}).catch(()=>{});
  S.live=null;save();
}
function begin(m){
  let i=S.courses.findIndex(c=>c.name===m.course);
  if(i<0)i=S.courses.push({name:m.course,holes:[]})-1;
  const c=S.courses[i];
  while(c.holes.length<m.count)c.holes.push({par:4});
  c.count=m.count;applyPars(c);m.pars.forEach((p,n)=>c.holes[n].par=p);
  Object.assign(S,{c:i,play:m.play,hole:m.play[0],scores:{},toTee:false});
  S.live.match=m;S.live.state='live';ui.view='play';
}
let running=false;
export async function sync(redraw){
  const l=S.live;if(!l||running||!ready())return;
  running=true;
  try{
    if(l.match){
      if(l.role==='host'&&!l.matchSent){await call(`${l.code}/match`,'PUT',l.match);l.matchSent=true;save();}
      const me={name:myName(),scores:pack(l.finished?l.mine:S.scores),done:!!l.finished}, text=JSON.stringify(me);
      if(text!==l.sent){await call(`${l.code}/${l.role}`,'PATCH',me);l.sent=text;save();}
    }
    const game=await call(l.code);
    if(S.live!==l)return;
    const before=JSON.stringify([l.state,l.other]);
    if(!game||(game.ended&&!l.finished)){S.live=null;save();redraw(true);alert('The live game was ended. Your own scores are still on your card.');return;}
    const them=game[l.role==='host'?'guest':'host'];
    if(them)l.other={name:them.name,scores:unpack(them.scores),done:!!them.done};
    if(l.state==='qr'&&game.host)l.state='waiting';
    let started=false;
    if(l.role==='guest'&&game.match&&!l.match){begin(game.match);started=true;}
    const round=l.date&&S.rounds.find(r=>r.date===l.date);
    if(round&&l.other)round.partner={name:l.other.name,scores:l.other.scores};
    if(started||JSON.stringify([l.state,l.other])!==before){save();redraw(started);}
  }catch{/* no signal: try again shortly */}
  finally{running=false;}
}
