import {S,course,roundStats} from '../state.js';
import {esc,icon} from './shared.js';

export function homeView(){
  const h=new Date().getHours();
  // Average over par for the last 10 rounds, each scaled to 18 holes (a 9-hole round counts double). No handicap
  const last=roundStats().slice(-10);
  const over=last.length?Math.round(last.reduce((t,x)=>t+x.over,0)/last.length):0;
  const going=S.play.length&&course();
  return `<header class="top"><div class="brand"><img src="mark.png" alt=""><div><b>GOLF <span>GUIDE</span></b><small>Play, track, improve</small></div></div><button data-v="profile" aria-label="Settings">${icon('gear')}</button></header>
  <div class="hello"><h1>Good ${h<12?'morning':h<18?'afternoon':'evening'},<span>${esc(S.name)}</span></h1><p>Ready to hit some balls?</p></div>
  <button class="go primary start" data-a="${going?'resume':'match'}"><span><b>${going?'Resume round':'Start round'}</b><small>${going?`${esc(course().name)}, hole ${S.hole+1}`:'Choose your course'}</small></span><i aria-hidden="true">${icon('next')}</i></button>
  <section class="panel" data-v="stats">
    <div class="who"><b>Performance</b><span>${last.length?'18-hole average to par':'No rounds yet'}</span></div>
    <strong>${last.length?(over>0?'+':'')+(over||'E'):'–'}</strong></section>
  <section class="member" data-v="club">
    <div class="who"><b>${esc(S.name)}</b><span>${esc(S.club||'Add your club in Profile')}</span></div>
    <span class="hlabel" aria-hidden="true">Handicap</span>
    <div class="ball" role="img" aria-label="Handicap ${esc(S.hcp==='-'?'not set':S.hcp)}"><strong>${esc(S.hcp)}</strong></div>
    <div class="number"><span>HNA Number</span><span>${esc(S.hna||'Not added')}</span></div></section>`;
}
