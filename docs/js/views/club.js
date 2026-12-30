import {S} from '../state.js';
import {esc} from './shared.js';

export const clubView=()=>{
  return `<h2>My Handicap</h2>
  <section class="card glass stack"><div class="tee"><span>Handicap Index</span><strong class="green">${esc(S.hcp)}</strong></div>
    <div class="tee"><span>Club</span><strong>${esc(S.club||'-')}</strong></div>
    <div class="tee"><span>HNA number</span><strong>${esc(S.hna||'-')}</strong></div></section>
  <button class="go" data-v="profile">Edit club and handicap</button>`;
};
