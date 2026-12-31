import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {others} from '../live.js';
import {toPar,parText,winner} from '../scores.js';

// One card per player: the shots for each hole, then the total, big enough to copy into another app
function card(name,scores,pars){
  const holes=Object.entries(scores).sort((a,b)=>a[0]-b[0]);
  return `<section class="card glass result"><h3>${esc(name)}</h3>
    <div class="holes">${holes.map(([h,v])=>`<div><b>${v}</b><small>Hole ${+h+1}</small></div>`).join('')}</div>
    <p class="grand"><span>Total, ${holes.length} hole${holes.length===1?'':'s'}</span><strong>${holes.reduce((a,[,v])=>a+v,0)}${holes.length?` <small>${parText(toPar(scores,pars))}</small>`:''}</strong></p></section>`;
}
// The line at the top: who won, and by how much
function headline(cards,r){
  const w=winner(cards); if(!w)return '';
  const names=w.first.map(i=>i?esc(cards[i].name):'You');
  const text=names.length>1?`${names.slice(0,-1).join(', ')} and ${names.at(-1)} tied`:`${names[0]} won by ${w.margin}`;
  const most=Math.max(...cards.map(c=>Object.keys(c.scores).length));
  const notes=[w.holes<most?`Compared on the ${w.holes} hole${w.holes===1?'':'s'} everyone scored.`:'',
    S.live?.date===r.date&&others().some(p=>!p.done)?'Others are still scoring, so this can change.':''].filter(Boolean).join(' ');
  return `<section class="card glass"><p class="winner">${text}</p>${notes?`<p class="label">${notes}</p>`:''}</section>`;
}
export function doneView(){
  const r=S.rounds[ui.held];
  const holes=S.courses.find(c=>c.name===r.course)?.holes||[], pars=holes.map(h=>h.par);
  const cards=[{name:S.name,scores:r.scores},...(r.others||(r.partner?[r.partner]:[]))];
  return `<h2>${esc(r.course)}</h2><p class="label">Round saved, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
  ${headline(cards,r)}${cards.map(p=>card(p.name,p.scores,pars)).join('')}
  <button class="go primary" data-v="home">Done</button>`;
}
