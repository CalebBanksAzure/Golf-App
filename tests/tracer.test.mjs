import test from 'node:test';
import assert from 'node:assert/strict';
import {trace,onPicture} from '../docs/js/tracer.js';

const marks=[{t:3,x:80,y:20},{t:1,x:0,y:100},{t:2,x:40,y:40}];
test('the line starts at the hit and passes through every mark',()=>{
  assert.deepEqual(trace(marks,.5),[]);
  const all=trace(marks,9,4);
  assert.deepEqual([all[0],all[4],all[8]],[{x:0,y:100},{x:40,y:40},{x:80,y:20}]);
  assert.equal(all.length,9);
});
test('the line grows with the video',()=>{
  assert.deepEqual(trace(marks,2,4).at(-1),{x:40,y:40});
});
test('taps on the bars beside the picture are ignored',()=>{
  assert.deepEqual(onPicture(50,100,100,200,200,200),{x:100,y:100});
  assert.equal(onPicture(50,10,100,200,200,200),null);
});
