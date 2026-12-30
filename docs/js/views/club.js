import {S} from '../state.js';
import {esc} from './shared.js';

export const clubView=()=>{
  return `<h2>${esc(S.club||'My Club')}</h2>
  <section class="card glass stack"><div class="tee"><span>Handicap Index</span><strong class="green">${esc(S.hcp)}</strong></div></section>
  <button class="go" data-v="profile">Edit club and handicap</button>`;
};
