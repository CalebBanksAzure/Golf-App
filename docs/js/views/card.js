import {S,course} from '../state.js';
import {esc} from './shared.js';
import {grouped,mine,cards} from '../live.js';
import {sheet} from './game.js';
export function cardView(){
    const scores=mine(), played=Object.entries(scores), tot=played.reduce((a,[,v])=>a+v,0), par=played.reduce((a,[i])=>a+course().holes[i].par,0);
  // Handicap strokes are shared out by the number of holes played
  const hcp=S.roundHcp??S.hcp, net=hcp!=='-'&&played.length?tot-Math.round(hcp*played.length/18):null;
  return `<h2>${esc(course().name)}</h2>
    <p class="total">${tot} <small>(${tot-par>0?'+':''}${tot-par})</small></p>${net===null?'':`<p class="label">Net ${net} with handicap ${esc(hcp)}</p>`}${grouped()?sheet(S.play,course().holes.map(h=>h.par),[{name:S.name,scores},...cards()]):`<section class="sheet glass"><table><tr><th>Hole</th><th>Par</th><th>Score</th></tr>${S.play.map(i=>{const x=course().holes[i];return `<tr data-h="${i}"><td>${i+1}</td><td>${x.par}</td><td>${scores[i]??''}</td></tr>`;}).join('')}</table></section>`}
    <button class="go primary" data-a="finish">Finish round</button>`;
}
