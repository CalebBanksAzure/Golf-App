import {S,course} from '../state.js';
import {esc} from './shared.js';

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
    <button class="go" data-a="cancel">Back</button></div>`;
}
