import {S,course} from '../state.js';
import {esc} from './shared.js';

export const homeView=()=>`<button class="go home" data-a="match">Play a match</button>`;

const num=(id,label,v)=>`<label class="row"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="36" value="${v}"></label>`;
export function matchView(pick=S.courses.length?S.c:-1){
  const c=S.courses[pick], n=c?c.count||c.holes.length:18;
  return `<h2>Play a match</h2>
    <label class="row"><span>Course</span><select id="pick">${S.courses.map((x,i)=>`<option value="${i}" ${i===pick?'selected':''}>${esc(x.name)}</option>`).join('')}<option value="-1" ${c?'':'selected'}>New course</option></select></label>
    ${c?'':'<label class="row"><span>Name</span><input id="name" autocomplete="off"></label>'}
    ${num('count','Holes on this course',n)}${num('from','Start at hole',1)}${num('to','Finish on hole',n)}
    <button class="go" data-a="start">Start match</button>
    <button class="go" data-a="cancel">Back</button>
    <button class="go" data-a="restore">Restore a backup</button>`;
}
