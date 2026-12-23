import test from 'node:test';
import assert from 'node:assert/strict';
import {getOutlook,handleRequest} from '../worker/index.js';
import {visualPeriods,hourlyPoints,weatherKind,modelKind} from '../public/visuals.js';
import {aviationView,hourlyView} from '../public/forecast.js';
import {AIRPORTS} from '../public/airports.js';
const now=Date.UTC(2026,10,4,12);
const seconds=now/1000;
const taf={rawTAF:'TAF CYKF sample',validTimeTo:seconds+10000,issueTime:'2026-11-04T10:00:00Z',fcsts:[
 {timeFrom:seconds-100,timeTo:seconds+1000,wspd:8,wdir:180,visib:'6+',clouds:[{cover:'SCT',base:500}]},
 {timeFrom:seconds+1000,timeTo:seconds+5000,timeBec:seconds+2000,fcstChange:'BECMG',wspd:14},
 {timeFrom:seconds+1500,timeTo:seconds+4000,fcstChange:'TEMPO',visib:2,clouds:[{cover:'BKN',base:600}]},
 {timeFrom:seconds+3000,timeTo:seconds+6000,fcstChange:'PROB',probability:30,visib:1},
]};
test('TAF transitions and conditional groups remain distinct from prevailing conditions',()=>{
 const p=visualPeriods(taf,now);assert.equal(p.length,4);assert.equal(p[1].transition,true);assert.equal(p[2].conditional,true);assert.equal(p[3].conditional,true);
 const html=aviationView(taf,{index:1,now});assert.match(html,/exact change time is uncertain/);assert.match(html,/TEMPO/);assert.match(html,/PROB 30%/);assert.match(html,/Ceiling 600 ft/);
});
test('expired and cancelled TAFs cannot produce an active visual projection',()=>{
 assert.equal(visualPeriods({...taf,validTimeTo:seconds-1},now).length,0);
 assert.equal(visualPeriods({...taf,rawTAF:'TAF CYKF CNL'},now).length,0);
 assert.match(aviationView(null,{now}),/No current TAF/);
});
test('model null values remain unavailable, never zero degrees or zero precipitation',()=>{
 const r={hours:[{time:seconds,temp:null,rainProbability:null,precipitation:null,code:null}]};
 const html=hourlyView(r,{now});assert.match(html,/temperature unavailable/);assert.match(html,/chance unavailable/);assert.doesNotMatch(html,/>0%/);assert.match(html,/Model forecast/);
});
test('hourly timeline advances with time and is bounded to the next 24 model hours',()=>{
 const r={hours:Array.from({length:48},(_,i)=>({time:seconds-3600+i*3600,temp:10}))};
 assert.equal(hourlyPoints(r,now)[0].time,seconds);assert.equal(hourlyPoints(r,now+1800000)[0].time,seconds+3600);assert.equal(hourlyPoints(r,now).length,24);
});
function modelFixture(){return AIRPORTS.map(({lat:latitude,lon:longitude})=>({latitude,longitude,hourly_units:{time:'unixtime',temperature_2m:'°C',precipitation_probability:'%',precipitation:'mm'},hourly:{time:[seconds],temperature_2m:[null],precipitation_probability:[25],precipitation:[.2],weather_code:[3],is_day:[1]}}));}
test('model forecasts map only the fixed airport locations, with validated units and nulls',async()=>{
 const data=await getOutlook({fetcher:async()=>Response.json(modelFixture()),now:()=>now});assert.equal(data.status,'ok');assert.deepEqual(data.records.map(r=>r.icaoId),AIRPORTS.map(a=>a.id));assert.equal(data.records[0].hours[0].temp,null);assert.equal(data.records[0].hours[0].rainProbability,25);
 for(const change of [f=>f[0].latitude=50,f=>f[0].hourly_units.temperature_2m='°F',f=>f[0].hourly.precipitation=[]]){const f=modelFixture();change(f);const d=await getOutlook({fetcher:async()=>Response.json(f)});assert.equal(d.status,'ok');assert.deepEqual(d.records.map(r=>r.icaoId),AIRPORTS.slice(1).map(a=>a.id));}
 const allBad=modelFixture().map(l=>({...l,latitude:0})),short=modelFixture().slice(1);
 for(const f of [allBad,short])assert.equal((await getOutlook({fetcher:async()=>Response.json(f)})).status,'unavailable');
});
test('hourly endpoint rejects arbitrary station queries and reports source failures',async()=>{
 assert.equal((await handleRequest(new Request('https://app.test/api/outlook?latitude=0'))).status,400);
 assert.equal((await handleRequest(new Request('https://app.test/api/outlook'),{},{fetcher:async()=>new Response('down',{status:500})})).status,503);
});
test('weather art never assumes clear skies for absent observations or model codes',()=>{
 assert.equal(weatherKind(null),'unknown');assert.equal(modelKind(null),'unknown');assert.equal(modelKind(4),'unknown');assert.equal(weatherKind({wxString:'-TSRA'}),'storm');
});
