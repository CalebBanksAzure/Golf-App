import test from 'node:test';
import assert from 'node:assert/strict';
import {counted,toPar,parText,winner} from '../docs/js/scores.js';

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
