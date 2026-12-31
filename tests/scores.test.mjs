import test from 'node:test';
import assert from 'node:assert/strict';
import {counted} from '../docs/js/scores.js';

test('the player’s own score always wins',()=>{
  assert.deepEqual(counted({12:5},[{12:6},{12:4}]),{12:5});
});
test('without it, the lowest number from the others counts',()=>{
  assert.deepEqual(counted({},[{12:6},{12:5},undefined]),{12:5});
});
test('one scorer is enough, and blank holes stay blank',()=>{
  assert.deepEqual(counted(undefined,[{0:4,1:7}]),{0:4,1:7});
});
