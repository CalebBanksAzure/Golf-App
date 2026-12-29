import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {CLUBS,NINE_HOLES,ALIASES} from '../clubs.js';

const num=(id,label,v)=>`<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="36" value="${v}"></label>`;
// Favourites first, then everything else, each group A to Z
export const byFav=(a,b)=>S.favs.includes(b)-S.favs.includes(a)||a.localeCompare(b);
// Faceted star: gold when favourite, engraved outline when not
const STAR='<svg viewBox="0 0 32 32" aria-hidden="true"><g class="gold"><path fill="#d99a1e" d="M16 17L16.0 2.5L19.7 11.9Z"/><path fill="#fff3b8" d="M16 17L19.7 11.9L29.8 12.5Z"/><path fill="#a86f0c" d="M16 17L29.8 12.5L22.0 18.9Z"/><path fill="#e8b030" d="M16 17L22.0 18.9L24.5 28.7Z"/><path fill="#8a5806" d="M16 17L24.5 28.7L16.0 23.3Z"/><path fill="#c98d17" d="M16 17L16.0 23.3L7.5 28.7Z"/><path fill="#b67d10" d="M16 17L7.5 28.7L10.0 18.9Z"/><path fill="#ffd657" d="M16 17L10.0 18.9L2.2 12.5Z"/><path fill="#e2a826" d="M16 17L2.2 12.5L12.3 11.9Z"/><path fill="#fffbe0" d="M16 17L12.3 11.9L16.0 2.5Z"/></g><path class="edge" d="M16.0 2.5L19.7 11.9L29.8 12.5L22.0 18.9L24.5 28.7L16.0 23.3L7.5 28.7L10.0 18.9L2.2 12.5L12.3 11.9Z"/></svg>';
const row=x=>{const f=S.favs.includes(x);return `<div class="opt"><button data-o="${esc(x)}" data-alias="${ALIASES[x]||''}">${esc(x)}</button><button class="star" data-f="${esc(x)}" aria-pressed="${f}" aria-label="Favourite ${esc(x)}">${STAR}</button></div>`;};
export function matchView(){
  const names=[...new Set([...S.courses.map(c=>c.name),...CLUBS])].sort(byFav);
  const c=S.courses.find(c=>c.name===ui.pick), n=c?c.count||c.holes.length:NINE_HOLES.includes(ui.pick)?9:18;
  return `<div class="centre stack"><h2>Start Round</h2>
    <button class="go select" data-a="drop" aria-expanded="false"><span>${ui.pick?esc(ui.pick):'Select course'}</span><span aria-hidden="true">▾</span></button>
    <section id="list" class="card glass" hidden><input id="find" type="search" placeholder="Search courses" aria-label="Search courses" autocomplete="off">
      <div class="options">${names.map(row).join('')}</div></section>
    ${ui.pick?`<details class="card glass"><summary>Holes (change if not a full round)</summary><div class="trio">${num('count','Holes on course',n)}${num('from','Start at hole',1)}${num('to','Finish on hole',n)}</div></details>`:''}
    <button class="go primary" data-a="start" ${ui.pick?'':'disabled'}>Start match</button>
    <button class="go" data-a="cancel">Back</button></div>`;
}
