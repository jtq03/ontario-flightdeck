import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {shellVersion} from '../scripts/shell-version.mjs';
const read=f=>readFile(new URL(`../public/${f}`,import.meta.url),'utf8');
test('service worker version matches the shell files (fix with: npm run shell)',async()=>{
 const {expected,current}=await shellVersion();assert.equal(current,expected);
});
test('every script the app imports is available offline',async()=>{
 const {files}=await shellVersion();
 for(const name of (await readdir(new URL('../public/',import.meta.url))).filter(f=>f.endsWith('.js')&&f!=='sw.js')){
  assert.ok(files.includes('./'+name),name);
  for(const [,path] of (await read(name)).matchAll(/from '\.\/([^']+)'/g))assert.ok(files.includes('./'+path),`${name} imports ${path}`);
 }
});
test('the shell loads nothing from third parties and keeps text at 11px or larger',async()=>{
 const css=await read('style.css'),page=await read('index.html');
 assert.doesNotMatch(css,/https?:/);assert.doesNotMatch(page,/<(?:script|link)[^>]+(?:src|href)="https?:/);
 for(const [,size] of css.matchAll(/font(?:-size)?:(?:[^;}]*?\s)?([\d.]+)px/g))assert.ok(Number(size)>=11,`${size}px`);
});
