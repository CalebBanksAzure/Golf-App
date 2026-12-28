import {$,S,ui,course} from './state.js';
import {live} from './gps.js';
import {nav} from './views/shared.js';
import {playView} from './views/play.js';
import {cardView} from './views/card.js';
import {setupView} from './views/setup.js';
import {homeView,matchView} from './views/match.js';

const views={play:playView,card:cardView,setup:setupView};
export function render(pick){
  const app=$('#app');
  if(ui.view==='match'){app.innerHTML=matchView(pick);return;}
  if(ui.view==='home'||!course()){app.innerHTML=homeView();return;}
  app.innerHTML=views[ui.view]()+nav(); live();
}
