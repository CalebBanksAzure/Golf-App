import {S,course,roundStats} from '../state.js';
import {esc,icon} from './shared.js';

// A small line of recent scores, shown once there are two rounds to join
function trend(v){
  if(v.length<2)return '';
  const lo=Math.min(...v),span=Math.max(...v)-lo||1;
  return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((n,i)=>`${i*100/(v.length-1)},${28-(n-lo)/span*24}`).join(' ')}"/></svg>`;
}

export function homeView(){
  const h=new Date().getHours(), all=roundStats(), holes=all.at(-1)?.holes;
  // Real scores, only from rounds as long as the latest one, so 9 holes is never doubled to 18
  const last=all.filter(x=>x.holes===holes).slice(-10);
  const avg=f=>last.reduce((t,x)=>t+f(x),0)/last.length;
  const over=last.length?Math.round(avg(x=>x.over*x.holes/18)*10)/10:0;
  const going=S.play.length&&course();
  return `<header class="top"><div class="brand"><img src="mark.png" alt=""><div><b>GOLF <span>GUIDE</span></b><small>Play, track, improve</small></div></div><button data-v="profile" aria-label="Settings">${icon('gear')}</button></header>
  <div class="hello"><h1>Good ${h<12?'morning':h<18?'afternoon':'evening'},<span>${esc(S.name)}</span></h1><p>Ready to hit some balls?</p></div>
  <button class="go primary start" data-a="${going?'resume':'match'}"><span><b>${going?'Resume round':'Start round'}</b><small>${going?`${esc(course().name)}, hole ${S.hole+1}`:'Choose your course'}</small></span><i aria-hidden="true">${icon('next')}</i></button>
  <section class="panel" data-v="stats">
    <div class="who"><b>Performance</b><span>${last.length?`${holes}-hole average, ${over>0?'+':''}${over} to par`:'No rounds yet'}</span></div>
    ${trend(last.map(x=>x.total))}<strong>${last.length?Math.round(avg(x=>x.total)):'–'}</strong></section>
  <section class="member" data-v="club">
    <div class="who"><b>${esc(S.name)}</b><span>${esc(S.club||'Add your club in Profile')}</span></div>
    <span class="hlabel" aria-hidden="true">Handicap</span>
    <div class="ball" role="img" aria-label="Handicap ${esc(S.hcp==='-'?'not set':S.hcp)}"><strong>${esc(S.hcp)}</strong></div>
    <div class="number"><span>HNA number</span><span>${esc(S.hna||'Not added')}</span></div></section>`;
}
