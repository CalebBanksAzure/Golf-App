import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERSION} from '../docs/js/version.js';

test('the version on the Profile page matches the saved copy’s name',()=>{
  const sw=readFileSync(new URL('../docs/sw.js',import.meta.url),'utf8');
  assert.ok(sw.includes(`'golf-v${VERSION}'`),'Raise VERSION and the cache name together');
});
