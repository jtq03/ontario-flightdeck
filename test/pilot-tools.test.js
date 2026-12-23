import test from 'node:test';
import assert from 'node:assert/strict';
import {runwayEnds,runwayWinds,components,densityAltitude} from '../public/runways.js';
import {checkMinimums,parseVisibility,cleanLimits} from '../public/minimums.js';
import {decodeReport,decodeWeather} from '../public/decode.js';
import {recentReports,pressureTrend,daylight,duration} from '../public/trends.js';
import {AIRPORTS,HOME} from '../public/airports.js';
import {LANDMARKS} from '../public/scene.js';
import {handleRequest} from '../worker/index.js';
const now=Date.UTC(2026,11,23,17),obsTime=now/1000-600;
const near=(a,b,t=1)=>assert.ok(Math.abs(a-b)<=t,`${a} is not within ${t} of ${b}`);
const heading=(a,r)=>runwayEnds(a).find(e=>e.id===r).heading;
test('runway headings are true, about 10 degrees less than the painted magnetic numbers',()=>{
 near(heading('CYKF','08'),65);near(heading('CYKF','26'),245);near(heading('CYKF','14'),128.6);
 near(heading('CYXU','09'),78);near(heading('CYXU','15'),139);near(heading('CYYZ','05'),46.5);near(heading('CYYZ','33R'),316.6);
});
test('every runway heading agrees with its painted number and local variation',()=>{
 for(const a of AIRPORTS)for(const r of runwayEnds(a.id)){const off=((r.heading+a.variation-Number(r.id.slice(0,2))*10+540)%360)-180;assert.ok(Math.abs(off)<=7,`${a.id} ${r.id}: ${off.toFixed(1)}`);}
});
test('Waterloo is home and first; every airport is unique and has its own landmark',()=>{
 assert.equal(AIRPORTS[0].id,HOME);assert.equal(new Set(AIRPORTS.map(a=>a.id)).size,AIRPORTS.length);assert.equal(new Set(AIRPORTS.map(a=>a.art)).size,AIRPORTS.length);
 for(const a of AIRPORTS)assert.ok(a.art in LANDMARKS,a.art);
});
test('wind components: headwind on the nose, positive crosswind from the right',()=>{
 near(components(360,10,360).head,10,.001);near(components(90,10,360).cross,10,.001);near(components(270,10,360).cross,-10,.001);near(components(180,10,360).head,-10,.001);
});
test('runways sort into wind and carry gust crosswind; missing or variable wind is not computed',()=>{
 const w=runwayWinds('CYKF',{wdir:310,wspd:14,wgst:23});
 assert.equal(w.ends[0].id,'32');assert.ok(Math.abs(w.ends[0].gustCross)>Math.abs(w.ends[0].cross));
 assert.equal(runwayWinds('CYKF',{wdir:'VRB',wspd:3}).state,'variable');assert.equal(runwayWinds('CYKF',{wspd:0,wdir:0}).state,'calm');assert.equal(runwayWinds('CYKF',{wspd:null}).state,'unknown');
});
test('density altitude matches field elevation in standard conditions and rises with heat',()=>{
 near(densityAltitude({temp:13,altim:1013.25},'CYKF'),1055,60);
 near(densityAltitude({temp:32,altim:1013.25},'CYKF'),3300,150);assert.equal(densityAltitude({temp:null,altim:1013},'CYKF'),null);
});
test('visibility parsing keeps fractions and open-ended values',()=>{
 assert.deepEqual(parseVisibility('6+'),{miles:6,atLeast:true,below:false});assert.equal(parseVisibility('1 1/2').miles,1.5);
 assert.equal(parseVisibility('M1/4').below,true);assert.equal(parseVisibility('P6SM').atLeast,true);assert.equal(parseVisibility(''),null);assert.equal(parseVisibility(null),null);
});
const good={icaoId:'CYKF',obsTime,wdir:245,wspd:8,visib:15,cover:'BKN',clouds:[{cover:'BKN',base:4000}]};
const status=(report,limits,key)=>checkMinimums(report,'CYKF',limits,now).items.find(i=>i.key===key).status;
test('personal minimums flag each limit, with exact limits counted as within',()=>{
 const limits={wind:8,gust:12,crosswind:5,ceiling:4000,visibility:15};
 assert.equal(checkMinimums(good,'CYKF',limits,now).status,'ok');
 assert.equal(status({...good,wspd:9},limits,'wind'),'outside');assert.equal(status({...good,wgst:13},limits,'gust'),'outside');
 assert.equal(status({...good,wdir:280,wspd:8,wgst:12},limits,'crosswind'),'outside');
 assert.equal(status({...good,clouds:[{cover:'OVC',base:3900}]},limits,'ceiling'),'outside');assert.equal(status({...good,visib:3},limits,'visibility'),'outside');
});
test('minimums never pass on missing, old or ambiguous data, and there are no default limits',()=>{
 assert.equal(checkMinimums(good,'CYKF',{},now).status,'unset');
 for(const report of [null,{...good,obsTime:obsTime-7200},{...good,wspd:null,visib:null,clouds:[],cover:null}])for(const i of checkMinimums(report,'CYKF',{wind:20,gust:20,crosswind:10,ceiling:1000,visibility:3},now).items)assert.equal(i.status,'unknown',i.key);
 assert.equal(status({...good,visib:'6+'},{visibility:9},'visibility'),'unknown');
 assert.equal(status({...good,wdir:'VRB',wspd:6},{crosswind:5},'crosswind'),'outside');
 assert.deepEqual(cleanLimits({wind:-1,gust:'20',ceiling:Infinity,visibility:5,evil:1}),{visibility:5});
});
const meaning=(raw,token)=>decodeReport(raw).find(t=>t.token===token)?.meaning;
test('METAR decoding covers wind, split visibility, weather, cloud and remarks',()=>{
 const raw='METAR CYXU 231600Z 28016G27KT 250V310 1 1/2SM R15/2600V4000FT/D -SN BLSN BKN009 OVC020CB M04/M05 A2977 RMK SN3SC5 SLP082 XYZZY';
 assert.match(meaning(raw,'28016G27KT'),/280° true at 16 kt, gusting 27/);assert.equal(meaning(raw,'1 1/2SM'),'1 1/2 statute miles');
 assert.equal(meaning(raw,'-SN'),'Light snow');assert.equal(meaning(raw,'BLSN'),'Blowing snow');assert.match(meaning(raw,'BKN009'),/base 900 ft/);assert.match(meaning(raw,'OVC020CB'),/cumulonimbus/);
 assert.equal(meaning(raw,'M04/M05'),'−4°C, dew point −5°C');assert.equal(meaning(raw,'SLP082'),'1008.2 hPa');assert.equal(meaning(raw,'SN3SC5'),'Snow 3/8, stratocumulus 5/8');assert.match(meaning(raw,'XYZZY'),/Not decoded/);assert.match(meaning(raw,'R15/2600V4000FT/D'),/Runway 15: 2,600 to 4,000 ft, getting worse/);
 assert.equal(decodeReport(raw).map(t=>t.token).join(' '),raw);
});
test('weather codes combine correctly and unknown groups are never guessed',()=>{
 assert.equal(decodeWeather('+TSRA'),'Heavy thunderstorm with rain');assert.equal(decodeWeather('-FZDZ'),'Light freezing drizzle');assert.equal(decodeWeather('VCSH'),'Showers in the vicinity');assert.equal(decodeWeather('-SHRASN'),'Light rain and snow showers');assert.equal(decodeWeather('QQ'),null);
 assert.equal(decodeReport('ZZZZ9')[0].label,'Not recognised');
});
test('TAF decoding explains validity and change groups',()=>{
 const raw='TAF CYKF 231140Z 2312/2412 24010KT P6SM FM231800 32018G28KT PROB30 2322/2402 1/2SM FG VV002 WS015/24045KT';
 assert.match(meaning(raw,'2312/2412'),/day 23 at 12:00Z to day 24 at 12:00Z/);assert.match(meaning(raw,'FM231800'),/replace the previous/);assert.match(meaning(raw,'PROB30'),/30% probability/);assert.equal(meaning(raw,'P6SM'),'More than 6 statute miles');assert.equal(meaning(raw,'VV002'),'Sky obscured, vertical visibility 200 ft');assert.match(meaning(raw,'WS015/24045KT'),/240° at 45 kt/);
});
test('trend merges history with the current report and needs a real three-hour comparison',()=>{
 const r=(h,altim)=>({icaoId:'CYKF',obsTime:now/1000-h*3600,altim});
 const list=recentReports([r(3,1015),r(1,1012),{...r(2,1000),icaoId:'CYXU'},r(9,990)],r(0,1011),'CYKF',now);
 assert.equal(list.length,3);assert.deepEqual(pressureTrend(list),{change:-4,label:'Falling'});assert.equal(pressureTrend([r(0,1011)]),null);
});
test('night follows civil twilight, not sunset',()=>{
 const d=daylight(AIRPORTS[0],now);assert.ok(d.dawn<d.sunrise&&d.sunrise<d.sunset&&d.sunset<d.dusk);
 assert.equal(daylight(AIRPORTS[0],d.sunset+60000).night,false);assert.equal(daylight(AIRPORTS[0],d.dusk+60000).night,true);assert.equal(duration(7860000),'2 h 11 min');
});
test('history endpoint is fixed, separate from current weather, and reports failure',async()=>{
 let asked;const fetcher=async url=>{asked=url;return Response.json([{icaoId:'CYKF',rawOb:'x'}]);};
 const get=(path,f=fetcher)=>handleRequest(new Request('https://app.test'+path),{},{fetcher:f});
 assert.equal((await get('/api/history')).status,200);assert.match(asked,/hours=7/);assert.equal((await get('/api/history?hours=99')).status,400);
 assert.equal((await get('/api/history',async()=>new Response('',{status:500}))).status,503);
 await get('/api/weather');assert.doesNotMatch(asked,/hours=/);
});
