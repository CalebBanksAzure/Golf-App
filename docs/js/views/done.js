import {S,ui,save} from '../state.js';
import {esc} from './shared.js';
import {others} from '../live.js';
import {toPar,parText,winner,shotsFor,stableford,readHcp} from '../scores.js';
import {courseCard} from '../cards.js';

const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
const holesOf=r=>{const c=S.courses.find(c=>c.name===r.course);return {c,list:c?.holes.slice(0,c.count||c.holes.length)||[]};};
// The switch at the top right: Medal counts shots, Stableford counts points
export const modeSwitch=()=>{
  const on=S.mode==='stableford'?'stableford':'medal';
  return `<div class="mode" role="group" aria-label="Scoring" data-on="${on}">${['medal','stableford'].map(m=>`<button data-a="mode" data-s="${m}" aria-pressed="${m===on}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>`;
};
// Slides the switch where it sits, so only the results below are redrawn
export function setMode(button){
  S.mode=button.dataset.s;save();
  const box=button.parentElement;box.dataset.on=S.mode;
  for(const b of box.children)b.setAttribute('aria-pressed',b===button);
  repaint();
}
const repaint=()=>{document.querySelector('.screen').innerHTML=doneView();};

// Everyone on this round, with the handicap locked when it started. Mine is first
function players(r){
  return [{key:'',name:S.name,scores:r.scores,hcp:r.hcp??S.hcp},...(r.others||(r.partner?[r.partner]:[])).map(p=>({...p,key:p.name}))]
    .map(p=>({...p,index:readHcp(p.hcp)}));
}
// Points for each player with a handicap, once the stroke index is known
function scored(r,cards){
  const {c,list}=holesOf(r);
  if(!c)return {cards};
  const card=courseCard(c), pars=list.map(h=>h.par);
  const ready=card.si?.length>=list.length;
  if(!ready)return {card,cards,ready};
  const si=card.si.slice(0,list.length);
  return {card,ready,cards:cards.map(p=>p.index===null?p:{...p,result:stableford(p.scores,pars,si,shotsFor(p.index,list.length))})};
}
// One card per player: the shots for each hole, then the total, big enough to copy into another app
function card(p,pars,points){
  const holes=Object.entries(p.scores).sort((a,b)=>a[0]-b[0]), res=points?p.result:null;
  const shots=holes.reduce((a,[,v])=>a+v,0);
  const cell=([h,v])=>{
    const x=res?.holes[h], dots=x?.strokes>0?'•'.repeat(x.strokes):x?.strokes<0?'+':'';
    return `<div><b>${v}</b><small>Hole ${+h+1}</small>${x?`<em>${plural(x.points,'pt')}</em>${dots?`<i aria-label="${x.strokes>0?plural(x.strokes,'shot')+' received':'one shot given back'}">${dots}</i>`:''}`:''}</div>`;
  };
  const total=res?`<strong>${res.total} <small>${res.total===1?'point':'points'}</small></strong><span>${plural(shots,'shot')}</span>`
    :`<strong>${shots}${holes.length?` <small>${parText(toPar(p.scores,pars))}</small>`:''}</strong>`;
  return `<section class="card glass result"><h3>${esc(p.name)} <small>${p.index===null?'No handicap':`Handicap ${p.index}`}</small></h3>
    <div class="holes">${holes.map(cell).join('')}</div>
    <p class="grand"><span>Total, ${plural(holes.length,'hole')}</span>${total}</p>${points&&p.index===null?'<p class="label">No Stableford score without a handicap.</p>':''}</section>`;
}
// The line at the top: who won, and by how much
function headline(cards,r,points){
  let first,margin,compared,left='';
  if(points){
    // Only players with a handicap can win on points
    const ranked=cards.flatMap((p,i)=>p.result?[[i,p.result.total]]:[]);
    if(ranked.length<2)return '';
    const best=Math.max(...ranked.map(x=>x[1])), rest=ranked.map(x=>x[1]).filter(t=>t<best);
    first=ranked.filter(x=>x[1]===best).map(x=>x[0]);margin=rest.length?plural(best-Math.max(...rest),'point'):'';
    if(ranked.length<cards.length)left='Players with no handicap are not included.';
  }else{
    const w=winner(cards); if(!w)return '';
    first=w.first;margin=w.margin;compared=w.holes;
  }
  const names=first.map(i=>i?esc(cards[i].name):'You');
  const text=names.length>1?`${names.slice(0,-1).join(', ')} and ${names.at(-1)} tied`:`${names[0]} won by ${margin}`;
  const most=Math.max(...cards.map(c=>Object.keys(c.scores).length));
  const notes=[compared<most?`Compared on the ${plural(compared,'hole')} everyone scored.`:'',
    S.live?.date===r.date&&others().some(p=>!p.done)?'Others are still scoring, so this can change.':'',left].filter(Boolean).join(' ');
  return `<section class="card glass"><p class="winner">${text}</p>${notes?`<p class="label">${notes}</p>`:''}</section>`;
}
const num=(id,label,v,attrs='')=>`<label class="field"><span>${label}</span><input id="${id}" inputmode="decimal" autocomplete="off" value="${v??''}" ${attrs}></label>`;
// The stroke index, so it can be checked against the scorecard or corrected
function setup(r,{card,ready}){
  if(!card)return '<p class="label">This course is no longer saved, so points cannot be worked out.</p>';
  const count=holesOf(r).list.length;
  const note=!ready?'Add the stroke index from the scorecard to get points.'
    :card.sure?'':'The stroke index for this course is not confirmed. Check it against your scorecard.';
  return `<section class="card glass stack">${note?`<p class="label">${note}</p>`:''}
    <details ${ready&&!ui.cardOpen?'':'open'}><summary data-a="cardToggle">Course card</summary>
      <p class="label">Stroke index for each hole</p>
      <div class="si">${Array.from({length:count},(_,i)=>num(`si${i}`,i+1,card.si?.[i],'maxlength="2"')).join('')}</div>
      <button class="go" data-a="saveCard">Save course card</button></details></section>`;
}
export function saveCard(){
  const r=S.rounds[ui.held], {c,list}=holesOf(r);
  const si=list.map((h,i)=>+document.getElementById(`si${i}`).value.trim());
  const max=Math.max(18,list.length);
  if(!si.every(v=>Number.isInteger(v)&&v>=1&&v<=max)||new Set(si).size!==si.length)return alert(`Give each hole its own stroke index from 1 to ${max}`);
  c.card={si};ui.cardOpen=false;save();repaint();
}
export function doneView(){
  const r=S.rounds[ui.held], pars=holesOf(r).list.map(h=>h.par), points=S.mode==='stableford';
  const game=points?scored(r,players(r)):{cards:players(r)};
  return `<h2>${esc(r.course)}</h2><p class="label">Round saved, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
  ${headline(game.cards,r,points)}${game.cards.map(p=>card(p,pars,points)).join('')}${points?setup(r,game):''}
  <button class="go primary" data-v="home">Done</button>`;
}
