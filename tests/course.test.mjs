import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world,fromWorld,fits} from '../docs/js/geo.js';
import {checked,loadCourses,applyMap} from '../docs/js/coursedata.js';
import {LENGTHS} from '../docs/js/clubs.js';

const WINDSOR='Windsor Park Golf Course';
// A straight hole running north, about this many metres long
const hole=m=>({par:3,tee:{lat:-29.8,lon:31},middle:{lat:-29.8+m/111195,lon:31},green:[[0,0]],line:[[-29.8,31],[-29.8+m/111195,31]]});

test('a short mashie hole is not taken for a full hole',()=>{
  const [first,second]=checked({[WINDSOR]:[hole(71),hole(420)]})[WINDSOR];
  assert.equal(first,null);
  assert.equal(second.line.length,2);
});
test('courses with no scorecard lengths are left as they are',()=>{
  assert.ok(checked({Other:[hole(71)]}).Other[0]);
});
test('the saved Windsor back nine matches the scorecard',()=>{
  const saved=JSON.parse(readFileSync(new URL('../docs/courses.json',import.meta.url)))[WINDSOR];
  for(let i=9;i<18;i++)assert.ok(fits(saved[i].line,LENGTHS[WINDSOR][i]),`hole ${i+1}`);
});
test('a wrong hole saved earlier is cleared, hand-marked points stay',async()=>{
  globalThis.fetch=async()=>({json:async()=>({[WINDSOR]:[hole(71),hole(86)]})});
  await loadCourses();
  const marked={lat:-29.81,lon:31.02};
  const c={name:WINDSOR,holes:[{par:4,tee:marked,middle:marked,green:[[0,0]]},{par:5,tee:marked,middle:marked}]};
  applyMap(c);
  assert.deepEqual(c.holes,[{par:4},{par:5,tee:marked,middle:marked}]);
});
test('a tapped spot on the map converts back to the same place',()=>{
  const p={lat:-29.8123,lon:31.0261},q=fromWorld(world(p));
  assert.ok(Math.abs(q.lat-p.lat)<1e-9&&Math.abs(q.lon-p.lon)<1e-9);
});
