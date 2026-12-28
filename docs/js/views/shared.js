import {S} from '../state.js';
export const nav=()=>`<div class="row"><button data-v="play">Play</button><button data-v="card">Card</button><button data-v="setup">Setup</button></div>`;
export const holeBar=()=>`<div class="row"><button data-a="prev" aria-label="Previous hole">‹</button><h2 class="mid">Hole ${S.hole+1}</h2><button data-a="nxt" aria-label="Next hole">›</button></div>`;
export const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
