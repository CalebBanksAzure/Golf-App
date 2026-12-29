import {$,S,ui,course} from './state.js';
import {live} from './gps.js';
import {nav} from './views/shared.js';
import {playView} from './views/play.js';
import {cardView} from './views/card.js';
import {setupView} from './views/setup.js';
import {matchView} from './views/match.js';
import {homeView} from './views/home.js';
import {statsView,coursesView,profileView,teeView,addView} from './views/pages.js';

const views={play:playView,card:cardView,setup:setupView,home:homeView,stats:statsView,courses:coursesView,profile:profileView,tee:teeView,add:addView};
export function render(){
  const app=$('#app');
  if(ui.view==='match'){app.innerHTML=matchView();return;}
  if(['play','card','setup'].includes(ui.view)&&!course())ui.view='home';
  app.innerHTML=views[ui.view]()+nav(); live();
}
