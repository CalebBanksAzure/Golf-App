import {$,S,ui,course,walking} from './state.js';
import {live} from './gps.js';
import {applyMap} from './coursedata.js';
import {nav} from './views/shared.js';
import {playView} from './views/play.js';
import {cardView} from './views/card.js';
import {setupView} from './views/setup.js';
import {matchView} from './views/match.js';
import {homeView} from './views/home.js';
import {statsView,coursesView,profileView,addView,editView} from './views/pages.js';

import {gameView} from './views/game.js';
import {clubView} from './views/club.js';
import {doneView} from './views/done.js';

const views={game:gameView,club:clubView,done:doneView,play:playView,card:cardView,setup:setupView,home:homeView,stats:statsView,courses:coursesView,profile:profileView,add:addView,edit:editView};
const back='<header class="topbar"><button class="back" data-v="home">‹ Back</button></header>';
// Only the middle area scrolls. The bottom bar sits outside it, so it never moves
let shown='';
function paint(head,body,foot){
  const app=$('#app'), top=app.querySelector('.screen')?.scrollTop||0;
  app.innerHTML=`${head}<div class="screen" data-view="${ui.view}">${body}</div>${foot}`;
  // A redraw of the same screen stays where it was
  if(shown===ui.view)app.querySelector('.screen').scrollTop=top;
  shown=ui.view;
}
export function render(){
  if(ui.view==='match'){paint(back,matchView(),nav());return;}
  if(['play','card','setup'].includes(ui.view)&&!course())ui.view='home';
  applyMap(course());
  const arrived=walking()?'<button class="back arrived" data-a="arrived">Switch to hole</button>':'';
  const top=ui.view==='play'?back.replace('</header>',`<button class="back end" data-a="endGame">End game</button>${arrived}</header>`):back;
  paint(ui.view==='home'?'':top,views[ui.view](),nav()); live();
}
