import {S,roundStats} from '../state.js';
import {esc} from './shared.js';

export const statsView=()=>{
  const r=roundStats().reverse();
  return `<h2>Stats</h2><section class="card glass stack">${r.length?r.map(x=>`<div class="tee"><div><strong>${esc(x.course)}</strong><small>${new Date(x.date).toLocaleDateString('en-GB')}, ${x.holes} holes</small></div><strong class="green">${x.total}</strong></div>`).join(''):'<p class="label">No finished rounds yet.</p>'}</section>`;
};
export const coursesView=()=>`<h2>Courses</h2>${S.courses.map((c,i)=>`<button class="go" data-c="${i}">${esc(c.name)} (${c.count||c.holes.length} holes) ›</button>`).join('')}
  <button class="go primary" data-c="-1">Add a course</button>`;
export const profileView=()=>`<h2>Profile</h2><section class="form glass stack"><label class="field"><span>Your name</span><input id="who" value="${esc(S.name)}" maxlength="20"></label>
  <button class="go" data-a="saveName">Save name</button></section>
  <button class="go" data-a="backup">Back up courses, scores and fault log (${S.log.length})</button><button class="go" data-a="restore">Restore a backup</button>`;
export const teeView=()=>{
  const t=S.tee||{date:'',time:'',club:''};
  const f=(id,label,type,v)=>`<label class="field"><span>${label}</span><input id="${id}" type="${type}" value="${esc(v)}"></label>`;
  return `<h2>Next Tee Time</h2><section class="form glass stack">${f('tdate','Date','date',t.date)}${f('ttime','Time','time',t.time)}${f('tclub','Golf club','text',t.club)}</section>
    <button class="go primary" data-a="saveTee">Save tee time</button>${S.tee?'<button class="go" data-a="clearTee">Remove tee time</button>':''}`;
};
export const addView=()=>`<h2>Add a course</h2><section class="form glass stack"><label class="field"><span>Name</span><input id="name" autocomplete="off"></label>
  <label class="field"><span>Holes on this course</span><input id="count" type="number" inputmode="numeric" min="1" max="36" value="18"></label></section>
  <button class="go primary" data-a="addCourse">Save course</button><button class="go" data-v="courses">Back</button>`;
