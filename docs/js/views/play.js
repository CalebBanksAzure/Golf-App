import {PARS} from '../clubs.js';
import {S,hole,course} from '../state.js';
export function playView(){
  const h=hole(), n=S.scores[S.hole]??h.par;
  const unsure=!PARS[course().name]&&course().holes.every(x=>x.par===4);
  return `<div id="gps" class="gps" role="status"></div>
    <section class="lens glass"><div class="big" id="mid">–</div><p class="unit">metres to middle of green</p>
      <div class="split"><div>Front<b id="front">–</b></div><div>Back<b id="back">–</b></div></div></section>
    ${h.middle?'':'<p class="unit">This green is not marked yet. Open Setup.</p>'}
    <section class="dock glass">
      <div class="holebar"><button data-a="prev" aria-label="Previous hole">‹</button><div><h2>Hole ${S.hole+1}</h2><p class="unit">Par ${h.par}${unsure?' (not confirmed)':''}</p></div><button data-a="nxt" aria-label="Next hole">›</button></div>
      <div class="stepper"><button data-a="minus" aria-label="One less">−</button><div><div class="score">${n}</div><p class="unit">strokes</p></div><button data-a="plus" aria-label="One more">+</button></div>
      <button class="go primary" data-a="save">Save score and go on</button></section>
    <button class="link" data-a="report">Distance looks wrong</button>`;
}
