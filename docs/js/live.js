// Live game: up to four phones share one match through Firebase. The state is saved on the phone and resent until it arrives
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
export const MAX=4;
// Sessions saved by the two-player version cannot be carried over
if(S.live&&S.live.v!==2)S.live=null;
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
// Everyone still in the game, lobby leader first
export const players=()=>Object.entries(S.live?.players||{}).filter(([,p])=>!p.left).sort((a,b)=>a[1].n-b[1].n).map(([id,p])=>({id,...p}));
export const others=()=>players().filter(p=>p.id!==S.live.id);
export const liveDot=()=>!!S.live&&!(S.live.finished&&others().every(p=>p.done));
const read=list=>Object.fromEntries(Object.entries(list||{}).map(([id,p])=>[id,{...p,scores:unpack(p.scores)}]));
const cards=()=>others().map(p=>({name:p.name,scores:p.scores||{}}));
const busy=()=>Object.keys(S.scores).length&&!confirm('This clears the unfinished card. Continue?');

// A phone that shows its QR code joins the lobby of the phone that scans it
export async function showCode(){
  if(busy())return false;
  const code=newCode();
  await call(`${code}/guest`,'PATCH',{name:myName()});
  S.scores={};S.play=[];S.live={v:2,code,role:'guest',state:'qr',players:{}};save();
  return true;
}
export async function join(qr){
  const game=await call(qr);
  if(!game?.guest||game.host||game.ended)throw new Error('That QR code is no longer open');
  // The first scan opens the lobby and makes this phone the leader
  const l=S.live||{v:2,code:newCode(),id:'host',role:'host',state:'joined',players:{host:{name:myName(),n:0}}};
  if(players().length>=MAX)throw new Error('That QR code cannot be added: the game is full');
  const id=qr.slice(0,8), them={name:game.guest.name,n:Object.keys(l.players).length||1};
  if(!S.live)await call(`${l.code}/players/host`,'PUT',l.players.host);
  await call(`${l.code}/players/${id}`,'PUT',them);
  await call(`${qr}/host`,'PATCH',{lobby:l.code});
  l.players[id]=them;S.live=l;save();
}
// The scanner has pressed Start: remember the match so it can be sent
export function shareMatch(c){
  if(!S.live)return;
  if(S.live.role!=='host'||S.live.state!=='joined'){leave();return;}
  S.live.match={course:c.name,count:c.count,play:S.play,pars:c.holes.slice(0,c.count).map(h=>h.par)};
  S.live.state='live';S.live.date=null;save();
}
// My card is saved: keep following the others until the game is closed
export function finishLive(round){
  if(S.live?.state!=='live'||S.live.finished)return;
  Object.assign(S.live,{finished:true,mine:round.scores,date:round.date});
  round.others=cards();
}
export function leave(){
  const l=S.live;if(!l)return;
  // The leader leaving ends the match for everyone. Anyone else only takes themselves out
  if(!l.finished&&l.state!=='qr'){
    if(l.role==='host')call(l.code,'PATCH',{ended:true}).catch(()=>{});
    else call(`${l.code}/players/${l.id}`,'PATCH',{left:true}).catch(()=>{});
  }else if(l.state==='qr')call(l.code,'PATCH',{ended:true}).catch(()=>{});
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
      if(text!==l.sent){await call(`${l.code}/players/${l.id}`,'PATCH',me);l.sent=text;save();}
    }
    const game=await call(l.code);
    if(S.live!==l)return;
    const before=JSON.stringify([l.state,l.players]);
    if(!game||(game.ended&&!l.finished)){S.live=null;save();redraw(true);alert('The live game was ended. Your own scores are still on your card.');return;}
    if(l.state==='qr'){
      if(!game.host?.lobby)return;
      // Scanned: move from my own QR code to the leader's lobby
      Object.assign(l,{id:l.code.slice(0,8),code:game.host.lobby,state:'waiting'});save();redraw(false);return;
    }
    l.players=read(game.players);
    let started=false;
    if(l.role==='guest'&&game.match&&!l.match){begin(game.match);started=true;}
    const round=l.date&&S.rounds.find(r=>r.date===l.date);
    if(round)round.others=cards();
    const over=l.finished&&others().every(p=>p.done);
    if(over)S.live=null;
    if(over||started||JSON.stringify([l.state,l.players])!==before){save();redraw(started);}
  }catch{/* no signal: try again shortly */}
  finally{running=false;}
}
