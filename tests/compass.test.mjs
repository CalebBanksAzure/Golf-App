import test from 'node:test';
import assert from 'node:assert/strict';
import {bearing,heading,turnTo,declination} from '../docs/js/geo.js';

const near=(a,b)=>assert.ok(Math.abs(turnTo(a,b))<0.5,`${a} is not ${b}`);
const here={lat:-29.8,lon:31};

test('bearing to a tee north, east, south and west',()=>{
  near(bearing(here,{lat:-29.799,lon:31}),0);
  near(bearing(here,{lat:-29.8,lon:31.001}),90);
  near(bearing(here,{lat:-29.801,lon:31}),180);
  near(bearing(here,{lat:-29.8,lon:30.999}),270);
});
test('phone heading is the same held flat, tilted or upright',()=>{
  for(const tilt of [0,45,90])near(heading(270,tilt,0),90);
  near(heading(0,30,0),0);
});
test('turns the short way round',()=>{
  assert.equal(turnTo(350,10),20);
  assert.equal(turnTo(10,350),-20);
  assert.equal(turnTo(-30,330),0);
});
test('magnetic north correction across South Africa',()=>{
  near(declination({lat:-29.84,lon:31.01}),-27.93);
  near(declination({lat:-33.92,lon:18.42}),-26.97);
  near(declination({lat:-26.2,lon:28.04}),-21.01);
});
