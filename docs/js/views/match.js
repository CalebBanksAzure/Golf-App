import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {CLUBS,NINE_HOLES,ALIASES} from '../clubs.js';

const num=(id,label,v)=>`<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="36" value="${v}"></label>`;
// Favourites first, then everything else, each group A to Z
export const byFav=(a,b)=>S.favs.includes(b)-S.favs.includes(a)||a.localeCompare(b);
const names=()=>[...new Set([...S.courses.map(c=>c.name),...CLUBS])];
const row=x=>`<div class="opt"><button data-o="${esc(x)}">${esc(x)}</button><button class="star" data-f="${esc(x)}" aria-pressed="${S.favs.includes(x)}" aria-label="Favourite ${esc(x)}"></button></div>`;

// Nothing shows until something is typed
export function results(q){
  q=q.trim().toLowerCase(); if(!q)return '';
  const hits=names().filter(x=>`${x} ${ALIASES[x]||''}`.toLowerCase().includes(q)).sort((a,b)=>a.localeCompare(b));
  if(!hits.length)return '<p class="note">No course found. Add it under Courses.</p><button data-v="courses">Open Courses</button>';
  return hits.slice(0,8).map(row).join('')+(hits.length>8?'<p class="note">Keep typing to see more.</p>':'');
}
export const favRows=()=>S.favs.length?[...S.favs].sort((a,b)=>a.localeCompare(b)).map(row).join(''):'<p class="note">Tap a star in the search results to add a favourite.</p>';

export function matchView(){
  const c=S.courses.find(c=>c.name===ui.pick), n=c?c.count||c.holes.length:NINE_HOLES.includes(ui.pick)?9:18;
  return `<div class="stack"><h2>Start Round</h2>
    <input id="find" type="search" placeholder="Search for a course" aria-label="Search for a course" autocomplete="off">
    <div id="results" class="list glass"></div>
    <button class="go select" data-a="drop" aria-expanded="false"><span>Favourites</span><span aria-hidden="true">▾</span></button>
    <div id="favs" class="list glass" hidden>${favRows()}</div>
    ${ui.pick?`<p class="chosen">Selected<strong>${esc(ui.pick)}</strong></p>
    <details class="card glass"><summary>Holes (change if not a full round)</summary><div class="trio">${num('count','Holes on course',n)}${num('from','Start at hole',1)}${num('to','Finish on hole',n)}</div></details>`:''}
    <button class="go primary" data-a="start" ${ui.pick?'':'disabled'}>Start match</button>
    <button class="go" data-v="courses">Add or edit courses</button></div>`;
}
