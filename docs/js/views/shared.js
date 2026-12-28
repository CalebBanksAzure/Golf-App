import {S,ui} from '../state.js';
export const nav=()=>`<nav class="nav glass">${[['play','Play'],['card','Card'],['setup','Setup']].map(([v,l])=>`<button data-v="${v}" ${ui.view===v?'aria-current="page"':''}>${l}</button>`).join('')}</nav>`;
export const holeBar=()=>`<header class="holebar"><button data-a="prev" aria-label="Previous hole">‹</button><h2>Hole ${S.hole+1}</h2><button data-a="nxt" aria-label="Next hole">›</button></header>`;
export const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
