import {S,POINTS,hole} from '../state.js';
import {holeBar} from './shared.js';
export function setupView(){
  const h=hole();
  return holeBar()+`<div id="gps" class="gps" role="status"></div>
    <div class="row"><span>Par</span><button data-a="par">${h.par}</button></div>
    ${POINTS.map(k=>`<div class="row"><span>${k[0].toUpperCase()+k.slice(1)}${h[k]?' ✓':''}</span><button data-m="${k}">Mark here</button><button data-p="${k}">Paste</button></div>`).join('')}
    <button class="go" data-a="match">Play a match</button>
    <button class="go" data-a="backup">Back up courses, scores and fault log (${S.log.length})</button><button class="go" data-a="restore">Restore a backup</button>`;
}
