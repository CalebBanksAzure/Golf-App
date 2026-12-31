import test from 'node:test';
import assert from 'node:assert/strict';
import {counted,toPar,parText,winner,playingHcp,strokesOn,points,stableford,readHcp} from '../docs/js/scores.js';
import {CARDS,courseCard} from '../docs/js/cards.js';
import {PARS} from '../docs/js/clubs.js';

const SI=Array.from({length:18},(_,i)=>i+1);

test('the player’s own score always wins',()=>{
  assert.deepEqual(counted({12:5},[{12:6},{12:4}]),{12:5});
});
test('without it, the lowest number from the others counts',()=>{
  assert.deepEqual(counted({},[{12:6},{12:5},undefined]),{12:5});
});
test('one scorer is enough, and blank holes stay blank',()=>{
  assert.deepEqual(counted(undefined,[{0:4,1:7}]),{0:4,1:7});
});
test('over and under par uses only the holes played',()=>{
  const pars=[4,3,5];
  assert.equal(parText(toPar({0:6,2:8},pars)),'+5');
  assert.equal(parText(toPar({1:2},pars)),'-1');
  assert.equal(parText(toPar({0:4,1:3},pars)),'Level');
});
test('the winner is compared on holes everyone scored',()=>{
  assert.deepEqual(winner([{scores:{0:5,1:4}},{scores:{0:4}}]),{first:[1],margin:1,holes:1});
  assert.deepEqual(winner([{scores:{0:4}},{scores:{0:4}}]),{first:[0,1],margin:0,holes:1});
  assert.equal(winner([{scores:{0:4}}]),null);
});
test('playing handicap is 95% of the course handicap, rounded once',()=>{
  assert.equal(playingHcp(14.2,72,134,72),16);
  assert.equal(playingHcp(18,70,129,70),20);
  assert.equal(playingHcp(18,70,113,70,9),9);
});
test('strokes go to the lowest stroke index first',()=>{
  assert.equal(strokesOn(20,SI,1),2);
  assert.equal(strokesOn(20,SI,2),1);
  assert.equal(strokesOn(5,SI,5),0);
  assert.equal(strokesOn(-1,SI,17),-1);
  assert.equal(strokesOn(-1,SI,0),0);
});
test('Stableford points from shots, par and strokes received',()=>{
  assert.deepEqual([6,5,4,3,2].map(v=>points(v,4,0)),[0,1,2,3,4]);
  assert.equal(points(5,4,1),2);
  assert.equal(points(12,4,2),0);
  assert.equal(stableford({0:5,1:4},[4,4],SI,1).total,4);
});
test('a handicap is 0 to 54, or nothing',()=>{
  assert.equal(readHcp('12,4'),12.4);
  assert.equal(readHcp('0'),0);
  assert.equal(readHcp('-'),null);
  assert.equal(readHcp('55'),null);
});
test('every course with pars has a card with each stroke index once',()=>{
  for(const name of Object.keys(PARS))assert.deepEqual([...CARDS[name].si].sort((a,b)=>a-b),SI,name);
});
test('typed course details win over the list',()=>{
  assert.equal(courseCard({name:'Kloof Country Club'}).tee,'White');
  assert.deepEqual(courseCard({name:'Kloof Country Club',card:{si:SI,tees:{White:[71,120]}}}).rating,[71,120]);
});
