import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {CLUBS,NINE_HOLES,ALIASES} from '../clubs.js';

const num=(id,label,v)=>`<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="36" value="${v}"></label>`;
// Favourites first, then everything else, each group A to Z
export const byFav=(a,b)=>S.favs.includes(b)-S.favs.includes(a)||a.localeCompare(b);
const row=x=>{const f=S.favs.includes(x);return `<div class="opt"><button data-o="${esc(x)}" data-alias="${ALIASES[x]||''}">${esc(x)}</button><button class="star" data-f="${esc(x)}" aria-pressed="${f}" aria-label="Favourite ${esc(x)}">${f?'★':'☆'}</button></div>`;};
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
