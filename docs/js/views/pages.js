import {VERSION} from '../version.js';
import {S,ui,roundStats} from '../state.js';
import {esc} from './shared.js';

function chart(v){
  if(v.length<2)return '';
  const lo=Math.min(...v),span=Math.max(...v)-lo||1;
  const pts=v.map((n,i)=>[6+i*308/(v.length-1),62-(n-lo)/span*52]);
  const line=pts.map(p=>p.join(',')).join(' ');
  return `<svg class="chart" viewBox="0 0 320 72" role="img" aria-label="Score for each recent round"><polygon points="6,72 ${line} 314,72" fill="#d4af5f" opacity=".18"/><polyline points="${line}" fill="none" stroke="#d4af5f" stroke-width="2"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" stroke="#d4af5f" stroke-width="2"/>`).join('')}</svg>`;
}
const PENCIL='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H5v15h15v-8M17 3l4 4-9 9H8v-4z"/></svg>';

export const statsView=()=>{
  const r=roundStats(), last=r.slice(-10).map(x=>x.score);
  return `<h2>Stats</h2>${last.length>1?`<section class="card glass">${chart(last)}<p class="label">Last ${last.length} rounds, per 18 holes</p></section>`:''}
  <section class="card glass stack">${r.length?r.reverse().map(x=>`<div class="round"><div><strong>${esc(x.course)}</strong><small>${new Date(x.date).toLocaleDateString('en-GB')}, ${x.holes} holes</small></div><strong class="green">${x.total}</strong>
    <button class="mini" data-a="editRound" data-i="${x.i}" aria-label="Edit round">${PENCIL}</button><button class="mini danger" data-a="deleteRound" data-i="${x.i}" aria-label="Delete round">✕</button></div>`).join(''):'<p class="label">No finished rounds yet.</p>'}</section>`;
};
export const editView=()=>{
  const r=S.rounds[ui.held];
  return `<h2>Edit round</h2><p class="label">${esc(r.course)}, ${new Date(r.date).toLocaleDateString('en-GB')}</p>
    <section class="card glass">${Object.keys(ui.draft).map(i=>`<div class="edit"><span>Hole ${+i+1}</span><button data-e="${i}" data-d="-1" aria-label="One less on hole ${+i+1}">−</button><b>${ui.draft[i]}</b><button data-e="${i}" data-d="1" aria-label="One more on hole ${+i+1}">+</button></div>`).join('')}</section>
    <button class="go primary" data-a="saveRound">Save changes</button><button class="go" data-v="stats">Cancel</button>`;
};
export const coursesView=()=>`<h2>Courses</h2>${S.courses.map((c,i)=>`<button class="go" data-c="${i}">${esc(c.name)} (${c.count||c.holes.length} holes) ›</button>`).join('')}
  <button class="go primary" data-c="-1">Add a course</button>`;
export const profileView=()=>`<h2>Profile</h2><section class="form glass stack"><label class="field"><span>Your name</span><input id="who" value="${esc(S.name)}" maxlength="30"></label>
  <label class="field"><span>My golf club</span><input id="club" value="${esc(S.club)}" maxlength="50"></label>
  <label class="field"><span>HNA membership number</span><input id="hna" value="${esc(S.hna||'')}" maxlength="20" inputmode="numeric"></label>
  <label class="field"><span>Handicap, whole number (empty for none)</span><input id="hcp" value="${esc(S.hcp==='-'?'':S.hcp)}" maxlength="2" inputmode="numeric" autocomplete="off"></label>
  <button class="go" data-a="saveName">Save profile</button></section>
  <button class="go" data-a="backup">Back up courses, scores and fault log (${S.log.length})</button><button class="go" data-a="restore">Restore a backup</button>
  <p class="version">Version ${VERSION}</p>`;
export const addView=()=>`<h2>Add a course</h2><section class="form glass stack"><label class="field"><span>Name</span><input id="name" autocomplete="off"></label>
  <label class="field"><span>Holes on this course</span><input id="count" type="number" inputmode="numeric" min="1" max="36" value="18"></label></section>
  <button class="go primary" data-a="addCourse">Save course</button>`;
