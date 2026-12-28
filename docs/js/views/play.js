import {S,hole} from '../state.js';
import {holeBar} from './shared.js';
export function playView(){
  const h=hole(), n=S.scores[S.hole]??h.par;
  return holeBar()+`<div id="gps" class="gps" role="status"></div>
    <div class="big" id="mid">–</div><p class="mid">metres to middle of green</p>
    <div class="row mid"><div>Front <h2 id="front">–</h2></div><div>Back <h2 id="back">–</h2></div></div>
    ${h.middle?'':'<p class="mid">This green is not marked yet. Open Setup.</p>'}
    <p class="mid">Par ${h.par}. Your strokes</p>
    <div class="row"><button data-a="minus" aria-label="One less">−</button><div class="score">${n}</div><button data-a="plus" aria-label="One more">+</button></div>
    <button class="go" data-a="save">Save score and go on</button>
    <button class="go" data-a="report">Distance looks wrong</button>`;
}
