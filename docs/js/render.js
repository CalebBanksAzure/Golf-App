import {$,S,ui,course} from './state.js';
import {live} from './gps.js';
import {nav} from './views/shared.js';
import {playView} from './views/play.js';
import {cardView} from './views/card.js';
import {setupView} from './views/setup.js';

const views={play:playView,card:cardView,setup:setupView};
export function render(){
  const app=$('#app');
  if(!course()){app.innerHTML=`<h2>Add your first course</h2><button class="go" data-a="c18">18 holes</button><button class="go" data-a="c9">9 holes</button><button class="go" data-a="restore">Restore a backup</button>`;return;}
  app.innerHTML=views[ui.view]()+nav(); live();
}
