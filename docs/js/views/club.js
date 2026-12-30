import {S,ui,roundStats} from '../state.js';
import {esc} from './shared.js';

const day=d=>new Date(d).toLocaleDateString('en-GB');

export const clubView=()=>{
  const last=roundStats().at(-1);
  return `<h2>${esc(S.club||'My Club')}</h2>
  <section class="card glass stack"><div class="tee"><span>Handicap Index</span><strong class="green">${esc(S.hcp)}</strong></div>
    <div class="tee"><span>HNA number</span><strong>${esc(S.hna||'-')}</strong></div></section>
  <button class="go" data-v="profile">Edit club and handicap</button>
  ${last?`<button class="go primary" data-a="toHna" data-i="${last.i}">Send latest round to HNA</button>`:''}`;
};

export const hnaView=()=>{
  const r=S.rounds[ui.held], holes=Object.entries(r.scores);
  return `<h2>Send to HNA</h2><p class="label">${esc(r.course)}, ${day(r.date)}</p>
  <section class="card glass"><div class="holes">${holes.map(([h,v])=>`<span><small>${+h+1}</small><b>${v}</b></span>`).join('')}</div>
    <div class="tee"><span>Gross, ${holes.length} holes</span><strong class="green">${holes.reduce((a,[,v])=>a+v,0)}</strong></div></section>
  <button class="go primary" data-a="copyCard">Copy card</button>
  <p class="label" id="copied" role="status">Then open your HNA app and enter these holes.</p>
  <a class="go button" href="https://www.handicaps.co.za" target="_blank" rel="noopener">No app? Open the HNA website</a>`;
};
