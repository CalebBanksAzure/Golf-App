import {S,ui,roundStats} from '../state.js';
import {differential,courseHandicap,handicapIndex} from '../whs.js';
import {esc} from './shared.js';

const course=n=>S.courses.find(c=>c.name===n);
// Only full rounds on a course with a rating and slope count towards the estimate
export const estimate=()=>handicapIndex(roundStats().flatMap(r=>{const c=course(r.course);return r.holes===18&&c?.cr&&c?.slope?[differential(r.total,c.cr,c.slope)]:[];}));
const day=d=>new Date(d).toLocaleDateString('en-GB');

export const clubView=()=>{
  const last=roundStats().at(-1), e=estimate();
  return `<h2>${esc(S.club||'My Club')}</h2>
  <section class="card glass stack"><div class="tee"><span>Handicap Index</span><strong class="green">${esc(S.hcp)}</strong></div>
    <div class="tee"><span>HNA number</span><strong>${esc(S.hna||'-')}</strong></div>
    <div class="tee"><span>App estimate</span><strong>${e??'-'}</strong></div>
    <p class="label">The estimate needs 3 full rounds with course rating and slope. It is not your official handicap.</p></section>
  <button class="go" data-v="profile">Edit club and handicap</button>
  ${last?`<button class="go primary" data-a="toHna" data-i="${last.i}">Send latest round to HNA</button>`:''}`;
};

export const hnaView=()=>{
  const r=S.rounds[ui.held], c=course(r.course), holes=Object.entries(r.scores);
  const gross=holes.reduce((a,[,v])=>a+v,0), par=holes.reduce((a,[h])=>a+(c?.holes[h]?.par??4),0);
  const rated=c?.cr&&c?.slope&&holes.length===18, index=parseFloat(S.hcp);
  return `<h2>Send to HNA</h2><p class="label">${esc(r.course)}, ${day(r.date)}</p>
  <section class="card glass"><div class="holes">${holes.map(([h,v])=>`<span><small>${+h+1}</small><b>${v}</b></span>`).join('')}</div>
    <div class="tee"><span>Gross, ${holes.length} holes</span><strong class="green">${gross}</strong></div>
    ${rated?`<div class="tee"><span>Score differential</span><strong>${differential(gross,c.cr,c.slope)}</strong></div>${isNaN(index)?'':`<div class="tee"><span>Course handicap</span><strong>${courseHandicap(index,c.cr,c.slope,par)}</strong></div>`}`:''}</section>
  <section class="form glass"><div class="pair"><label class="field"><span>Course rating</span><input id="cr" inputmode="decimal" value="${c?.cr??''}"></label><label class="field"><span>Slope</span><input id="slope" inputmode="numeric" value="${c?.slope??''}"></label></div>
    <button class="go" data-a="saveRating">Save rating from the scorecard</button></section>
  <a class="go primary button" href="https://www.handicaps.co.za" target="_blank" rel="noopener" data-a="copyCard">Copy card and open HNA</a>
  <p class="label">Log in there and enter these holes. Then put your new index in Profile.</p>`;
};
