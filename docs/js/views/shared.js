import {S,ui} from '../state.js';
import {liveDot} from '../live.js';
const P={gear:'M10.5 2h3l.5 3 2 .9 2.6-1.8 2 2L18.900 8.700l.8 2 3 .5v2.600l-3 .5-.8 2 1.7 2.600-2 2-2.600-1.8-2 .9-.5 3h-3l-.5-3-2-.9-2.600 1.8-2-2 1.700-2.600-.8-2-3-.5v-2.600l3-.5.800-2-1.700-2.600 2-2L8 5.900l2-.9zM12 9a3 3 0 100 6 3 3 0 000-6z',
  calendar:'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5',pin:'M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.500 7 12 7 12zM12 8a2 2 0 100 4 2 2 0 000-4z',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',home:'M3 11l9-8 9 8M5 10v11h5v-6h4v6h5V10',stats:'M5 21v-7M12 21V4M19 21V9',courses:'M7 21V3l11 4-11 4M4 21h10',
  profile:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',play:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 14a2 2 0 100-4 2 2 0 000 4z',
  next:'M5 12h14M13 6l6 6-6 6',card:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',game:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 5a3 3 0 010 6M18 14c3 .5 4 2.5 4 6',setup:'M4 7h16M4 17h16M9 4v6M15 14v6'};
export const icon=n=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
export const nav=()=>{
  const tabs=['play','card','setup'].includes(ui.view)?['home','play','card',...(S.live?['game']:[])]:['home','stats','game','play','profile'];
  return `<nav class="nav glass">${tabs.map(v=>`<button data-v="${v}" ${ui.view===v||(v==='play'&&ui.view==='match')?'aria-current="page"':''}>${icon(v)}${v==='game'&&liveDot()?'<i class="dot" aria-label="Live"></i>':''}${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</nav>`;
};
export const holeBar=()=>`<header class="holebar"><button data-a="prev" aria-label="Previous hole">‹</button><h2>Hole ${S.hole+1}</h2><button data-a="nxt" aria-label="Next hole">›</button></header>`;
export const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
