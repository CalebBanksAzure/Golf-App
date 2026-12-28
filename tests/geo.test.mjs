import test from 'node:test';
import assert from 'node:assert/strict';
import {metres,average,parseCoords} from '../docs/js/geo.js';

test('0.001 degrees of latitude is about 111 m',()=>{
  assert.ok(Math.abs(metres({lat:-29.8,lon:31},{lat:-29.801,lon:31})-111.2)<0.5);
});
test('averaging favours the more accurate reading',()=>{
  const p=average([{lat:0,lon:0,acc:3},{lat:1,lon:1,acc:9}]);
  assert.ok(Math.abs(p.lat-0.1)<1e-9);
});
test('rejects text that is not coordinates',()=>{
  assert.equal(parseCoords('hole 4'),null);
  assert.deepEqual(parseCoords('-29.81234, 31.01234'),{lat:-29.81234,lon:31.01234});
});
