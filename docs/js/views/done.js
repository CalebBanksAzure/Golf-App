import {S,ui,save} from '../state.js';
import {esc} from './shared.js';
import {others} from '../live.js';
import {toPar,parText,winner,playingHcp,stableford,readHcp} from '../scores.js';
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

// Everyone on this round, with the handicap they played off. Mine is first
function players(r){
  const typed=r.hcps||{};
  return [{key:'',name:S.name,scores:r.scores,hcp:r.hcp??S.hcp},...(r.others||(r.partner?[r.partner]:[])).map(p=>({...p,key:p.name}))]
    .map(p=>({...p,index:readHcp(typed[p.key]??p.hcp)}));
}
// Points for each player, once the course card and their handicap are known
function scored(r,cards){
  const {c,list}=holesOf(r);
  if(!c)return {cards};
  const card=courseCard(c,r.tee||S.tee), pars=list.map(h=>h.par);
  const ready=!!card.rating&&card.si?.length>=list.length;
  if(!ready)return {card,cards,ready};
  const si=card.si.slice(0,list.length), par=pars.reduce((a,v)=>a+v,0)*18/list.length;
  return {card,ready,cards:cards.map(p=>{
    if(p.index===null)return p;
    const playing=playingHcp(p.index,...card.rating,par,list.length);
    return {...p,playing,result:stableford(p.scores,pars,si,playing)};
  })};
}
const hcpField=p=>`<label class="field"><span>${p.key?`Handicap for ${esc(p.name)}`:'Your handicap'}, to get points</span><input data-hcp="${esc(p.key)}" inputmode="decimal" maxlength="4" autocomplete="off"></label>`;
// One card per player: the shots for each hole, then the total, big enough to copy into another app
function card(p,pars,points){
  const holes=Object.entries(p.scores).sort((a,b)=>a[0]-b[0]), res=points?p.result:null;
  const shots=holes.reduce((a,[,v])=>a+v,0);
  const cell=([h,v])=>{
    const x=res?.holes[h], dots=x?.strokes>0?'•'.repeat(x.strokes):x?.strokes<0?'+':'';
    return `<div><b>${v}</b><small>Hole ${+h+1}</small>${x?`<em>${plural(x.points,'pt')}</em>${dots?`<i aria-label="${x.strokes>0?plural(x.strokes,'shot')+' received':'one shot given back'}">${dots}</i>`:''}`:''}</div>`;
  };
  const total=res?`<strong>${res.total} <small>${res.total===1?'point':'points'}</small></strong><span>${plural(shots,'shot')}, playing handicap ${p.playing<0?`+${-p.playing}`:p.playing}</span>`
    :`<strong>${shots}${holes.length?` <small>${parText(toPar(p.scores,pars))}</small>`:''}</strong>`;
  return `<section class="card glass result"><h3>${esc(p.name)}</h3>
    <div class="holes">${holes.map(cell).join('')}</div>
    <p class="grand"><span>Total, ${plural(holes.length,'hole')}</span>${total}</p>${points&&p.index===null?hcpField(p):''}</section>`;
}
// The line at the top: who won, and by how much
function headline(cards,r,points){
  let first,margin,compared;
  if(points){
    if(cards.length<2||!cards.every(p=>p.result))return '';
    const totals=cards.map(p=>p.result.total), best=Math.max(...totals), rest=totals.filter(t=>t<best);
    first=totals.flatMap((t,i)=>t===best?[i]:[]);margin=rest.length?plural(best-Math.max(...rest),'point'):'';
  }else{
    const w=winner(cards); if(!w)return '';
    first=w.first;margin=w.margin;compared=w.holes;
  }
  const names=first.map(i=>i?esc(cards[i].name):'You');
  const text=names.length>1?`${names.slice(0,-1).join(', ')} and ${names.at(-1)} tied`:`${names[0]} won by ${margin}`;
  const most=Math.max(...cards.map(c=>Object.keys(c.scores).length));
  const notes=[compared<most?`Compared on the ${plural(compared,'hole')} everyone scored.`:'',
    S.live?.date===r.date&&others().some(p=>!p.done)?'Others are still scoring, so this can change.':''].filter(Boolean).join(' ');
  return `<section class="card glass"><p class="winner">${text}</p>${notes?`<p class="label">${notes}</p>`:''}</section>`;
}
const num=(id,label,v,attrs='')=>`<label class="field"><span>${label}</span><input id="${id}" inputmode="decimal" autocomplete="off" value="${v??''}" ${attrs}></label>`;
// Tee choice, and the course card so it can be checked or corrected
function setup(r,{card,ready}){
  if(!card)return '<p class="label">This course is no longer saved, so points cannot be worked out.</p>';
  const count=holesOf(r).list.length;
  const note=!ready?'Add the rating, slope and stroke index from the scorecard to get points.'
    :card.sure?'':'The stroke index for this course is not confirmed. Check it against your scorecard.';
  return `<section class="card glass stack">${card.names.length>1?`<label class="field"><span>Tee played</span><select id="tee">${card.names.map(t=>`<option${t===card.tee?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`:''}
    ${note?`<p class="label">${note}</p>`:''}
    <details ${ready&&!ui.cardOpen?'':'open'}><summary data-a="cardToggle">Course card</summary>
      <div class="pairs">${num('rating','Rating, 18 holes',card.rating?.[0])}${num('slope','Slope',card.rating?.[1])}</div>
      <p class="label">Stroke index for each hole</p>
      <div class="si">${Array.from({length:count},(_,i)=>num(`si${i}`,i+1,card.si?.[i],'maxlength="2"')).join('')}</div>
      <button class="go" data-a="saveCard">Save course card</button></details></section>`;
}
export function saveCard(){
  const r=S.rounds[ui.held], {c,list}=holesOf(r), value=id=>+document.getElementById(id).value.trim().replace(',','.');
  const rating=value('rating'), slope=value('slope'), si=list.map((h,i)=>value(`si${i}`));
  if(!(rating>=25&&rating<=90))return alert('Course rating is a number such as 70.5');
  if(!(Number.isInteger(slope)&&slope>=55&&slope<=155))return alert('Slope is a whole number from 55 to 155');
  const max=Math.max(18,list.length);
  if(!si.every(v=>Number.isInteger(v)&&v>=1&&v<=max)||new Set(si).size!==si.length)return alert(`Give each hole its own stroke index from 1 to ${max}`);
  const {tee}=courseCard(c,r.tee||S.tee);
  c.card={si,tees:{...c.card?.tees,[tee]:[rating,slope]}};ui.cardOpen=false;save();repaint();
}
// The tee and handicap boxes save as soon as they change
export function changed(input){
  const r=S.rounds[ui.held];
  if(input.id==='tee')r.tee=S.tee=input.value;
  else if(input.dataset.hcp!==undefined){
    const n=readHcp(input.value);
    if(n===null){if(input.value.trim())alert('Handicap is a number from 0 to 54');return;}
    (r.hcps??={})[input.dataset.hcp]=n;
  }else return;
  save();repaint();
}
export function doneView(){
  const r=S.rounds[ui.held], pars=holesOf(r).list.map(h=>h.par), points=S.mode==='stableford';
  const game=points?scored(r,players(r)):{cards:players(r)};
  return `<h2>${esc(r.course)}</h2><p class="label">Round saved, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
  ${headline(game.cards,r,points)}${game.cards.map(p=>card(p,pars,points)).join('')}${points?setup(r,game):''}
  <button class="go primary" data-v="home">Done</button>`;
}
