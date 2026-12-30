import {S,ui} from '../state.js';
import {esc} from './shared.js';
import {ready} from '../live.js';

const sum=o=>Object.values(o).reduce((a,v)=>a+v,0);
function sheet(play,pars,mine,other){
  const names=other?[S.name.split(' ')[0],other.name]:['Score'], cards=other?[mine,other.scores]:[mine];
  return `<section class="sheet glass"><table class="versus"><tr><th>Hole</th><th>Par</th>${names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>
    ${play.map(i=>`<tr><td>${i+1}</td><td>${pars[i]}</td>${cards.map(c=>`<td>${c[i]??''}</td>`).join('')}</tr>`).join('')}
    <tr class="sum"><td>Total</td><td></td>${cards.map(c=>`<td>${sum(c)}</td>`).join('')}</tr></table></section>`;
}
// Compare only holes that both players have filled in
function lead(mine,other){
  const both=Object.keys(mine).filter(h=>other.scores[h]!=null);
  if(!both.length)return 'Waiting for the first scores';
  const d=both.reduce((a,h)=>a+mine[h]-other.scores[h],0), after=`after ${both.length} hole${both.length>1?'s':''}`;
  return d?`${d<0?'You lead':`${esc(other.name)} leads`} by ${Math.abs(d)} ${after}`:`All square ${after}`;
}
const button=(a,label,primary)=>`<button class="go${primary?' primary':''}" data-a="${a}">${label}</button>`;
const card=text=>`<section class="card glass"><p>${text}</p></section>`;

export function gameView(){
  const l=S.live, solo=S.play.length&&S.courses[S.c];
  const own=()=>sheet(S.play,S.courses[S.c].holes.map(h=>h.par),S.scores);
  if(ui.scanning)return `<h2>Scan the QR code</h2><video id="cam" class="cam" playsinline muted></video>${button('stopScan','Cancel')}`;
  if(!ready())return `<h2>Game</h2>${solo?own():''}${card('Live games are not set up yet. Add your Firebase database address in js/config.js.')}`;
  if(!l)return `<h2>Game</h2>${solo?own():card('Play with a partner: one of you shows a QR code and the other scans it.')}${button('scan','Scan their QR',true)}${button('showCode','Show my QR')}`;
  if(l.state==='qr'){
    const q=window.qrcode(0,'M');q.addData('golfguide:'+l.code);q.make();
    return `<h2>Ready to be scanned</h2><div class="qr">${q.createSvgTag({cellSize:6,margin:16,scalable:true})}</div><p class="label">On the other phone, open Game and tap Scan their QR.</p>${button('leaveGame','Cancel')}`;
  }
  if(l.state==='waiting')return `<h2>Waiting for match to start</h2>${card(`You are with ${esc(l.other?.name||'your partner')}. The round opens here when they tap Start.`)}${button('leaveGame','Leave game')}`;
  if(l.state==='joined')return `<h2>${esc(l.other.name)} has joined</h2>${card('Choose the course and holes, then start the round.')}${button('match','Choose course',true)}${button('leaveGame','Leave game')}`;
  const mine=l.finished?l.mine:S.scores, other=l.other||{name:'Partner',scores:{}}, pars=l.match.pars;
  return `<h2>${esc(l.match.course)}</h2><p class="lead">${lead(mine,other)}</p>${sheet(l.match.play,pars,mine,other)}
    ${other.done?`<p class="label">${esc(other.name)} has finished.</p>`:''}${l.finished?button('leaveGame','Close game'):button('resume','Back to my hole',true)}`;
}
