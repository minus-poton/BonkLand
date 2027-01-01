import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('../../src/engine/music.js',import.meta.url),'utf8');
const session=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},hidden:false},localStorage:{getItem(){return null}},sfxMuted:false,sfxVolume:1,clearTimeout(){},setTimeout(){},console});
vm.runInContext(code,session);
const ev=s=>vm.runInContext(s,session);
assert.equal(ev('MUSIC_FILES.lobby'),'campfire-courtyard');
assert.equal(ev('MUSIC_FILES.match'),'bouncewood');
ev("musicSetArena('crater')");assert.equal(ev('MUSIC_FILES.match'),'ember-hop');
ev("musicSetArena('classic')");assert.equal(ev('MUSIC_FILES.match'),'bouncewood');
ev("musicSetArena('unknown')");assert.equal(ev('MUSIC_FILES.match'),'bouncewood');
for(const map of ['crater','classic'])for(const fmt of ['ogg','mp3']){ev("musicSetArena('"+map+"')");const p=ev('MUSIC_FILES.match');assert(fs.statSync(new URL('../../assets/music/'+p+'.'+fmt,import.meta.url)).size>1000)}
console.log('Music map track and both existing supplied formats: 9/9');
