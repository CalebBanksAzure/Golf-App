import {S,course} from '../state.js';
import {esc} from './shared.js';

export const homeView=()=>`<section class="centre">
  <svg class="crest" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="rgba(0,0,0,.6)" stroke="#d9b45b" stroke-width="3"/><circle cx="60" cy="60" r="48" fill="none" stroke="#7a5c1c"/><path d="M52 90V28" stroke="#fbe7a6" stroke-width="4" stroke-linecap="round"/><path d="M54 29L86 40L54 52Z" fill="#d9b45b"/><ellipse cx="60" cy="91" rx="24" ry="5" fill="none" stroke="#d9b45b" stroke-width="2"/></svg>
  <h1>Dad's Golf</h1>
  <button class="go primary home" data-a="match">Play a match</button></section>`;

const num=(id,label,v)=>`<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="36" value="${v}"></label>`;
export function matchView(pick=S.courses.length?S.c:-1){
  const c=S.courses[pick], n=c?c.count||c.holes.length:18;
  return `<div class="centre stack"><h2>Play a match</h2>
    <section class="form glass stack">
    <label class="field"><span>Course</span><select id="pick">${S.courses.map((x,i)=>`<option value="${i}" ${i===pick?'selected':''}>${esc(x.name)}</option>`).join('')}<option value="-1" ${c?'':'selected'}>New course</option></select></label>
    ${c?'':'<label class="field"><span>Name</span><input id="name" autocomplete="off"></label>'}
    <div class="trio">${num('count','Holes on this course',n)}${num('from','Start at hole',1)}${num('to','Finish on hole',n)}</div>
    </section>
    <button class="go primary" data-a="start">Start match</button>
    <button class="go" data-a="cancel">Back</button>
    <button class="go" data-a="restore">Restore a backup</button></div>`;
}
