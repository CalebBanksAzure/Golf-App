import {S,ui} from '../state.js';
import {esc} from './shared.js';

// One card per player: the shots for each hole, then the total, big enough to copy into another app
function card(name,scores){
  const holes=Object.entries(scores).sort((a,b)=>a[0]-b[0]);
  return `<section class="card glass result"><h3>${esc(name)}</h3>
    <div class="holes">${holes.map(([h,v])=>`<div><b>${v}</b><small>Hole ${+h+1}</small></div>`).join('')}</div>
    <p class="grand"><span>Total, ${holes.length} hole${holes.length===1?'':'s'}</span><strong>${holes.reduce((a,[,v])=>a+v,0)}</strong></p></section>`;
}
export function doneView(){
  const r=S.rounds[ui.held];
  return `<h2>${esc(r.course)}</h2><p class="label">Round saved, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
  ${card(S.name,r.scores)}${(r.others||(r.partner?[r.partner]:[])).map(p=>card(p.name,p.scores)).join('')}
  <button class="go primary" data-v="home">Done</button>`;
}
