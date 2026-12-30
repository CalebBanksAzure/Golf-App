import {S,course,roundStats} from '../state.js';
import {esc,icon} from './shared.js';

// A small line of recent scores, shown once there are two rounds to join
function trend(v){
  if(v.length<2)return '';
  const lo=Math.min(...v),span=Math.max(...v)-lo||1;
  return `<svg class="spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((n,i)=>`${i*100/(v.length-1)},${28-(n-lo)/span*24}`).join(' ')}"/></svg>`;
}

export function homeView(){
  const h=new Date().getHours(), last=roundStats().slice(-10);
  const avg=k=>last.reduce((t,x)=>t+x[k],0)/last.length, over=last.length?avg('over'):0;
  const going=S.play.length&&course();
  return `<header class="top"><div class="brand"><img src="mark.png" alt=""><div><b>GOLF <span>GUIDE</span></b><small>Play, track, improve</small></div></div><button data-v="profile" aria-label="Settings">${icon('gear')}</button></header>
  <div class="hello"><h1>Good ${h<12?'morning':h<18?'afternoon':'evening'},<span>${esc(S.name)}</span></h1><p>Ready to hit some balls?</p></div>
  <button class="go primary start" data-a="${going?'resume':'match'}"><span><b>${going?'Resume round':'Start round'}</b><small>${going?`${esc(course().name)}, hole ${S.hole+1}`:'Choose your course'}</small></span><i aria-hidden="true">${icon('next')}</i></button>
  <section class="panel" data-v="stats">
    <div class="who"><b>Performance</b><span>${last.length?`Average, ${over>0?'+':''}${over.toFixed(1)} to par`:'No rounds yet'}</span></div>
    ${trend(last.map(x=>x.score))}<strong>${last.length?Math.round(avg('score')):'–'}</strong></section>
  <section class="member" data-v="club">
    <div class="who"><b>My Handicap</b><span>${esc(S.club||'Add your club in Profile')}</span></div>
    <div class="ball" role="img" aria-label="Handicap ${esc(S.hcp==='-'?'not set':S.hcp)}"><strong>${esc(S.hcp)}</strong></div>
    <div class="number"><span>HNA number</span><span>${esc(S.hna||'Not added')}</span></div></section>`;
}
