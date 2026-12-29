import {S,course,roundStats} from '../state.js';
import {esc,icon} from './shared.js';

const teeText=t=>new Date(`${t.date}T${t.time}`).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const one=n=>n.toFixed(1);
function chart(v){
  if(v.length<2)return '';
  const lo=Math.min(...v),span=Math.max(...v)-lo||1;
  const pts=v.map((n,i)=>[6+i*308/(v.length-1),62-(n-lo)/span*52]);
  const line=pts.map(p=>p.join(',')).join(' ');
  return `<svg class="chart" viewBox="0 0 320 72" role="img" aria-label="Score for each recent round"><polygon points="6,72 ${line} 314,72" fill="#7ee84a" opacity=".18"/><polyline points="${line}" fill="none" stroke="#7ee84a" stroke-width="2"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" stroke="#7ee84a" stroke-width="2"/>`).join('')}</svg>`;
}
export function homeView(){
  const h=new Date().getHours(), r=roundStats(), last=r.slice(-10), prev=r.slice(-20,-10);
  const avg=(a,k)=>a.reduce((s,x)=>s+x[k],0)/a.length;
  const diff=last.length&&prev.length?avg(last,'score')-avg(prev,'score'):null;
  const over=last.length?avg(last,'over'):null;
  const t=S.tee&&new Date(`${S.tee.date}T23:59`)>=new Date()?S.tee:null;
  const going=S.play.length&&course();
  return `<header class="top"><img src="logo.png" alt="Golf Guide. Play, track, improve"><button data-v="profile" aria-label="Settings">${icon('gear')}</button></header>
  <div class="hello"><h1>Good ${h<12?'Morning':h<18?'Afternoon':'Evening'}, <span>${esc(S.name)}</span></h1><p>Ready to hit some balls?</p></div>
  <section class="card glass tee"><div><small>${icon('calendar')} Next Tee Time</small><strong>${t?teeText(t):'Not set'}</strong><small>${icon('pin')} ${t?esc(t.club):'Add your next booking'}</small></div>
    <button class="pill" data-v="tee">${t?'View Details':'Set Time'} ›</button></section>
  <button class="go primary start" data-a="${going?'resume':'match'}"><img src="golfer.png" alt=""><span>${going?'Resume Round':'Start Round'}</span><span>›</span></button>
  <section class="card glass tappable" data-v="stats"><div class="head"><b>${icon('trend')} Your Performance</b><button data-v="stats">Last 10 Rounds ›</button></div>
  ${last.length?`<div class="perf"><div class="ring">${Math.round(avg(last,'score'))}<small>Avg Score</small></div>
    <div><b>${diff===null?'–':(diff>0?'↑ ':'↓ ')+one(Math.abs(diff))}</b><span class="label">vs Previous 10</span></div>
    <div><b>${over>0?'+':''}${one(over)}</b><span class="label">Avg to Par</span></div></div>${chart(last.map(x=>x.score))}
    <p class="label">Scores shown per 18 holes</p>`:'<p class="label">Finish a round to see your scores here.</p>'}</section>`;
}
