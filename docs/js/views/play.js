import {PARS} from '../clubs.js';
import {S,hole,course} from '../state.js';
import {holeBar} from './shared.js';
export function playView(){
  const h=hole(), n=S.scores[S.hole]??h.par;
  return holeBar()+`<div id="gps" class="gps" role="status"></div>
    <section class="lens glass"><div class="big" id="mid">–</div><p class="unit">metres to middle of green</p>
      <div class="split"><div>Front<b id="front">–</b></div><div>Back<b id="back">–</b></div></div></section>
    ${h.middle?'':'<p>This green is not marked yet. Open Setup.</p>'}
    <p class="unit">Par ${h.par}${!PARS[course().name]&&course().holes.every(x=>x.par===4)?' (not confirmed, change it in Setup)':''}. Your strokes</p>
    <div class="stepper"><button data-a="minus" aria-label="One less">−</button><div class="score">${n}</div><button data-a="plus" aria-label="One more">+</button></div>
    <button class="go primary" data-a="save">Save score and go on</button>
    <button class="go" data-a="report">Distance looks wrong</button>`;
}
