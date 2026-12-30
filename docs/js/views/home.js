import {S,course,roundStats} from '../state.js';
import {esc,icon} from './shared.js';

export function homeView(){
  const h=new Date().getHours(), last=roundStats().slice(-10);
  const avg=k=>last.reduce((t,x)=>t+x[k],0)/last.length, over=last.length?avg('over'):0;
  const going=S.play.length&&course();
  return `<header class="top"><img src="logo.png" alt="Golf Guide. Play, track, improve"><button data-v="profile" aria-label="Settings">${icon('gear')}</button></header>
  <div class="hello"><h1>Good ${h<12?'Morning':h<18?'Afternoon':'Evening'}, <span>${esc(S.name)}</span></h1><p>Ready to hit some balls?</p></div>
  <button class="go primary start" data-a="${going?'resume':'match'}"><img src="golfer.png" alt=""><span>${going?'Resume Round':'Start Round'}</span><span>›</span></button>
  <div class="duo">
    <section class="card glass tile" data-v="stats"><b>${icon('trend')} Performance</b>
      <strong>${last.length?Math.round(avg('score')):'–'}</strong><small>${last.length?`Avg score, ${over>0?'+':''}${over.toFixed(1)} to par`:'No rounds yet'}</small><em>Last 10 rounds ›</em></section>
    <section class="card glass tile" data-v="club"><b>${icon('courses')} My Handicap</b>
      <strong>${esc(S.hcp)}</strong><small>${esc(S.club||'Add your club')}</small><em>HNA number: ${esc(S.hna||'add in Profile')}</em></section></div>`;
}
