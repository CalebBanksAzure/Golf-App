import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {ready,players,others,MAX} from '../live.js';

const sum=o=>Object.values(o).reduce((a,v)=>a+v,0);
function sheet(play,pars,cards){
  return `<section class="sheet glass"><table class="versus"><tr><th>Hole</th><th>Par</th>${cards.map(p=>`<th>${esc(p.name.split(' ')[0])}</th>`).join('')}</tr>
    ${play.map(i=>`<tr><td>${i+1}</td><td>${pars[i]}</td>${cards.map(p=>`<td>${p.scores[i]??''}</td>`).join('')}</tr>`).join('')}
    <tr class="sum"><td>Total</td><td></td>${cards.map(p=>`<td>${sum(p.scores)}</td>`).join('')}</tr></table></section>`;
}
// Compare only holes that everyone has filled in. The first card is mine
function lead(cards){
  const all=Object.keys(cards[0].scores).filter(h=>cards.every(p=>p.scores[h]!=null));
  if(cards.length<2||!all.length)return 'Waiting for the other scores';
  const t=cards.map((p,n)=>({n,name:p.name,v:all.reduce((a,h)=>a+p.scores[h],0)})).sort((a,b)=>a.v-b.v), after=`after ${all.length} hole${all.length>1?'s':''}`;
  const d=t[1].v-t[0].v;
  return d?`${t[0].n?`${esc(t[0].name)} leads`:'You lead'} by ${d} ${after}`:`Level at the top ${after}`;
}
const roster=()=>`<section class="card glass"><ol class="roster">${players().map((p,n)=>`<li>${esc(p.name)}${n?'':'<small>Lobby leader</small>'}</li>`).join('')}</ol></section>`;
const button=(a,label,primary)=>`<button class="go${primary?' primary':''}" data-a="${a}">${label}</button>`;
const card=text=>`<section class="card glass"><p>${text}</p></section>`;

export function gameView(){
  const l=S.live, solo=S.play.length&&S.courses[S.c];
  const own=()=>sheet(S.play,S.courses[S.c].holes.map(h=>h.par),[{name:'Score',scores:S.scores}]);
  if(ui.scanning)return `<h2>Scan the QR code</h2><video id="cam" class="cam" playsinline muted></video>${button('stopScan','Cancel')}`;
  if(!ready())return `<h2>Game</h2>${solo?own():''}${card('Live games are not set up yet. Add your Firebase database address in js/config.js.')}`;
  if(!l)return `<h2>Game</h2>${solo?own():card('The lobby leader scans each player&#39;s QR code. Up to 4 players.')}${button('scan','Scan a player',true)}${button('showCode','Show my QR')}`;
  if(l.state==='qr'){
    const q=window.qrcode(0,'M');q.addData('golfguide:'+l.code);q.make();
    return `<h2>Ready to be scanned</h2><div class="qr">${q.createSvgTag({cellSize:6,margin:16,scalable:true})}</div><p class="label">On the other phone, open Game and tap Scan a player.</p>${button('leaveGame','Cancel')}`;
  }
  if(l.state==='waiting')return `<h2>Waiting for match to start</h2>${roster()}${button('leaveGame','Leave game')}`;
  const n=players().length;
  if(l.state==='joined')return `<h2>Lobby, ${n} of ${MAX}</h2>${roster()}<div class="pair">${n<MAX?button('scan','Scan another player'):''}${button('match','Start game',true)}</div>${button('leaveGame','Close lobby')}`;
  const mine={name:S.name,scores:l.finished?l.mine:S.scores}, cards=[mine,...others().map(p=>({name:p.name,scores:p.scores||{}}))];
  const done=others().filter(p=>p.done).map(p=>esc(p.name));
  return `<h2>${esc(l.match.course)}</h2>${l.finished?`<p class="label">Your round is finished. The others are still playing.</p>${button('leaveGame','Close game',true)}`:''}<p class="lead">${lead(cards)}</p>${sheet(l.match.play,l.match.pars,cards)}
    ${done.length?`<p class="label">Finished: ${done.join(', ')}</p>`:''}${l.finished?'':button('resume','Back to my hole',true)}`;
}
