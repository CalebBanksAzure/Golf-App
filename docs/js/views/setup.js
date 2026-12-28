import {S,POINTS,hole} from '../state.js';
import {holeBar} from './shared.js';
export function setupView(){
  const h=hole();
  return holeBar()+`<div id="gps" class="gps" role="status"></div>
    <button class="go" data-a="par">Par ${h.par}</button>
    <section class="points glass stack">
    ${POINTS.map(k=>`<div class="point"><span>${k[0].toUpperCase()+k.slice(1)}${h[k]?' ✓':''}</span><button data-m="${k}">Mark here</button><button data-p="${k}">Paste</button></div>`).join('')}</section>
    <button class="go" data-a="match">Play a match</button>
    <button class="go" data-a="backup">Back up courses, scores and fault log (${S.log.length})</button><button class="go" data-a="restore">Restore a backup</button>`;
}
