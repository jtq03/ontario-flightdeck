import test from 'node:test';
import assert from 'node:assert/strict';
import SunCalc from '../public/vendor/suncalc.js';
import {getAtmosphere,solarState} from '../public/atmosphere.js';
import {AIRPORTS} from '../public/weather.js';
import {weatherKind} from '../public/visuals.js';
const airport=AIRPORTS[0],date=new Date('2026-11-04T17:00:00Z');
const times=SunCalc.getTimes(date,airport.lat,airport.lon);
const clear={cover:'CLR',clouds:[],wxString:''};
const noon=times.solarNoon.getTime(),night=Date.parse('2026-11-05T03:00:00Z');
function contrast(a,b){const l=h=>{const rgb=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};const x=l(a),y=l(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test('solar phases follow airport sunrise/sunset across the year, not fixed clock hours',()=>{
 for(const day of ['2026-01-15T17:00:00Z','2026-06-15T17:00:00Z','2026-11-04T17:00:00Z']){
  const t=SunCalc.getTimes(new Date(day),airport.lat,airport.lon);
  assert.equal(solarState(airport,t.sunrise.getTime()).phase,'dawn');
  assert.equal(solarState(airport,t.sunset.getTime()).phase,'dusk');
  assert.equal(solarState(airport,t.solarNoon.getTime()).phase,'day');
  assert.equal(solarState(airport,t.nadir.getTime()).phase,'night');
 }
});
test('day, dawn, dusk and night change the entire surface palette',()=>{
 const states=[getAtmosphere(clear,airport,noon),getAtmosphere(clear,airport,times.sunrise.getTime()),getAtmosphere(clear,airport,times.sunset.getTime()),getAtmosphere(clear,airport,night)];
 assert.deepEqual(states.map(s=>s.phase),['day','dawn','dusk','night']);
 for(const role of ['--bg','--paper','--navy','--scene-top'])assert.equal(new Set(states.map(s=>s.vars[role])).size,4,role);
 assert.equal(states[0].moonOpacity,0);assert.equal(states[3].sunOpacity,0);
 assert.ok(states[3].moonOpacity>0);
});
test('clear skies contain no cloud layers; overcast obscures sun, moon and stars',()=>{
 assert.equal(getAtmosphere(clear,airport,noon).cloud,0);
 for(const when of [noon,night]){const s=getAtmosphere({cover:'OVC'},airport,when);assert.equal(s.overcast,true);assert.equal(s.sunOpacity,0);assert.equal(s.moonOpacity,0);assert.equal(s.starsOpacity,0);}
 assert.equal(weatherKind({clouds:[{cover:'BKN',base:1200}]}),'cloud');
});
test('rain, snow and fog are distinct layers with weather-specific palettes',()=>{
 const rain=getAtmosphere({cover:'OVC',wxString:'RA'},airport,noon),snow=getAtmosphere({cover:'OVC',wxString:'SN'},airport,noon),fog=getAtmosphere({cover:'VV',wxString:'FG'},airport,noon);
 assert.equal(rain.rain,true);assert.equal(rain.snow,false);assert.equal(snow.snow,true);assert.equal(snow.rain,false);assert.equal(fog.fog,true);
 assert.notEqual(rain.vars['--bg'],snow.vars['--bg']);assert.equal(fog.sunOpacity,0);
});
test('unknown observations never produce a sunny or starry illustration',()=>{
 for(const when of [noon,night]){const s=getAtmosphere(null,airport,when);assert.equal(s.kind,'unknown');assert.equal(s.sunOpacity,0);assert.equal(s.moonOpacity,0);assert.equal(s.starsOpacity,0);}
});
test('sun moves above the horizon at midday and themes update for different airports',()=>{
 const dawn=getAtmosphere(clear,airport,times.sunrise.getTime()),day=getAtmosphere(clear,airport,noon),dusk=getAtmosphere(clear,airport,times.sunset.getTime());
 assert.ok(day.sunY<dawn.sunY);assert.ok(day.sunY<dusk.sunY);assert.ok(dawn.sunX<dusk.sunX);
 assert.notEqual(solarState(AIRPORTS[1],noon).sunrise,solarState(AIRPORTS[2],noon).sunrise);
});
test('text and button contrast stays readable across time and weather combinations',()=>{
 for(const when of Array.from({length:144},(_,i)=>Date.parse('2026-11-04T00:00:00Z')+i*600000))for(const report of [clear,{cover:'BKN'},{cover:'OVC'},{cover:'OVC',wxString:'SN'},{cover:'OVC',wxString:'RA'},{wxString:'FG',cover:'VV'}]){
  const s=getAtmosphere(report,airport,when),v=s.vars;
  assert.ok(contrast(v['--ink'],v['--paper'])>=4.5,`${s.phase} ${s.kind} body`);
  assert.ok(contrast(v['--muted'],v['--paper'])>=4.5,`${s.phase} ${s.kind} secondary`);
  for(const sky of s.cloud>=.95||s.rain||s.snow?['--scene-cloud-dark']:['--scene-top'])assert.ok(contrast(v['--hero-ink'],v[sky])>=4.5,`${s.phase} ${s.kind} hero`);
  assert.ok(contrast(v['--accent'],v['--paper'])>=4.5,`${s.phase} ${s.kind} accent`);
  assert.ok(contrast(v['--muted'],v['--surface-soft'])>=4.5,`${s.phase} ${s.kind} secondary on soft`);
  assert.ok(contrast(v['--button-ink'],v['--navy'])>=4.5,`${s.phase} ${s.kind} button`);
 }
});
