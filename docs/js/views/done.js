import {S,ui} from '../state.js';
import {esc} from './shared.js';

// The finished round, with the total big enough to copy into another app
export function doneView(){
  const r=S.rounds[ui.held], holes=Object.entries(r.scores).sort((a,b)=>a[0]-b[0]);
  return `<h2>${esc(r.course)}</h2><p class="label">Round saved, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
  <section class="card glass final"><p class="label">Total score</p><strong>${holes.reduce((a,[,v])=>a+v,0)}</strong><p class="label">${holes.length} holes</p></section>
  ${r.partner?`<p class="label">${esc(r.partner.name)}: ${Object.values(r.partner.scores).reduce((a,v)=>a+v,0)} from ${Object.keys(r.partner.scores).length} holes</p>`:''}
  <section class="card glass"><div class="holes">${holes.map(([h,v])=>`<span><small>${+h+1}</small><b>${v}</b></span>`).join('')}</div></section>
  <button class="go primary" data-v="home">Done</button>`;
}
