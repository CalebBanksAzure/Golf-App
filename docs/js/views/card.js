import {S,course} from '../state.js';
import {esc} from './shared.js';
export function cardView(){
    const played=Object.entries(S.scores), tot=played.reduce((a,[,v])=>a+v,0), par=played.reduce((a,[i])=>a+course().holes[i].par,0);
  return `<h2>${esc(course().name)}</h2>
    <p class="total">${tot} <small>(${tot-par>0?'+':''}${tot-par})</small></p><section class="sheet glass"><table><tr><th>Hole</th><th>Par</th><th>Score</th></tr>${S.play.map(i=>{const x=course().holes[i];return `<tr data-h="${i}"><td>${i+1}</td><td>${x.par}</td><td>${S.scores[i]??''}</td></tr>`;}).join('')}</table></section>
    <button class="go primary" data-a="finish">Finish round</button>
    ${S.rounds.slice().reverse().map(r=>`<p class="past">${new Date(r.date).toLocaleDateString()} ${esc(r.course)}: ${Object.values(r.scores).reduce((a,b)=>a+b,0)} over ${Object.keys(r.scores).length} holes</p>`).join('')}`;
}
