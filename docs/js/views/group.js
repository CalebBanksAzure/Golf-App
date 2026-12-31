// Group games: a box for each player above the score buttons
import {S,$} from '../state.js';
import {esc} from './shared.js';
import {others,card,who,entry} from '../live.js';

const first=name=>name.trim().split(/\s+/)[0];
function parts(){
  const me=S.live.id, sel=who(), h=S.hole;
  const list=[{id:me,name:'You'},...others().map(p=>({id:p.id,name:first(p.name),scores:p.scores}))];
  const chosen=list.find(p=>p.id===sel), typed=entry(sel)[h], counts=card(sel)[h];
  const boxes=list.map(p=>`<button data-w="${p.id}" aria-pressed="${p.id===sel}"><span>${esc(p.name)}</span><b>${card(p.id)[h]??'–'}</b></button>`).join('');
  // Says why the box shows a different number from the one just entered
  const note=typed!=null&&typed!==counts?(chosen.scores?.[h]!=null?`${esc(chosen.name)}’s own score counts: ${counts}`:`The lowest entry counts: ${counts}`):'';
  return {row:`<div class="boxes">${boxes}</div>${note?`<p role="status">${note}</p>`:''}`,number:String(typed??counts??'–'),label:sel===me?'strokes':`for ${chosen.name}`};
}
export const groupRow=()=>`<div id="group"></div>`;
// Filled in place, so other players' scores appear without redrawing the map
export function paintGroup(){
  const box=$('#group'); if(!box)return;
  const {row,number,label}=parts();
  if(box.dataset.row!==row){box.dataset.row=row;box.innerHTML=row;}
  $('.stepper .score').textContent=number;
  $('.stepper .unit').textContent=label;
}
