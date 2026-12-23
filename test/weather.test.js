import test from 'node:test';
import assert from 'node:assert/strict';
import {ceiling, wind, minutesOld, tafState, latest, escapeHTML} from '../public/weather.js';
import {handleRequest, getProduct} from '../worker/index.js';

test('ceiling uses the lowest broken/overcast layer, never scattered cloud',()=>{
 assert.equal(ceiling({clouds:[{cover:'SCT',base:300},{cover:'OVC',base:1800},{cover:'BKN',base:900}]}).value,'900');
 assert.equal(ceiling({cover:'CLR',clouds:[]}).value,'None');
 assert.equal(ceiling({cover:'VV',clouds:[{cover:'VV',base:null}]}).value,'Unknown');
 assert.equal(ceiling({clouds:[]}).value,'—');
 assert.equal(ceiling({vertVis:200,cover:'VV'}).value,'200');
});
test('missing data does not become calm, clear or a fresh observation',()=>{
 assert.equal(wind({wspd:null}).value,'—');
 assert.equal(wind({wspd:0}).value,'Calm');
 assert.equal(wind({wspd:7,wdir:'VRB',wgst:15}).detail,'Variable · gust 15 kt');
 assert.equal(minutesOld(null),Infinity);
 assert.equal(minutesOld('invalid'),Infinity);
});
test('TAF validity includes expired, future and cancelled forecasts',()=>{
 const now=1700000000000;
 assert.equal(tafState({validTimeFrom:1699990000,validTimeTo:1699999999},now).label,'Expired');
 assert.equal(tafState({validTimeFrom:1700000100,validTimeTo:1700001000},now).label,'Starts later');
 assert.equal(tafState({validTimeFrom:1699990000,validTimeTo:1700001000},now).warning,false);
 assert.equal(tafState({rawTAF:'TAF CYKF 010000Z CNL'},now).label,'Cancelled');
});
test('latest observation wins independently of source array order',()=>{
 assert.equal(latest([{icaoId:'CYKF',obsTime:2},{icaoId:'CYKF',obsTime:4},{icaoId:'CYXU',obsTime:9}],'CYKF','metar').obsTime,4);
});
test('partial forecast failure does not suppress valid observations',async()=>{
 const fetcher=async url=>url.includes('/metar?')?Response.json([{icaoId:'CYKF',rawOb:'METAR CYKF sample'}]):new Response('Unavailable',{status:503});
 const response=await handleRequest(new Request('https://app.test/api/weather'),{}, {fetcher});
 const data=await response.json();assert.equal(response.status,200);assert.equal(data.products.metar.status,'ok');assert.equal(data.products.taf.status,'unavailable');assert.equal(data.notams.status,'not_connected');
});
test('both failed feeds are an error, not empty weather',async()=>{
 const response=await handleRequest(new Request('https://app.test/api/weather'),{}, {fetcher:async()=>{throw new Error('Network down');}});
 assert.equal(response.status,503);
});
test('204 is valid empty data; malformed payloads are unavailable',async()=>{
 assert.equal((await getProduct('taf',{fetcher:async()=>new Response(null,{status:204})})).status,'ok');
 assert.equal((await getProduct('taf',{fetcher:async()=>Response.json({unexpected:true})})).status,'unavailable');
 assert.equal((await getProduct('taf',{fetcher:async()=>Response.json([{icaoId:'EVIL',rawTAF:'x'}])})).status,'unavailable');
});
test('cache hits preserve original upstream fetch time',async()=>{
 let saved, calls=0;
 const cache={async match(){return saved?.clone();},async put(key,response){saved=response.clone();}};
 const fetcher=async()=>{calls++;return Response.json([{icaoId:'CYKF',rawOb:'METAR CYKF sample'}]);};
 const first=await getProduct('metar',{fetcher,cache,now:()=>1700000000000});
 const second=await getProduct('metar',{fetcher,cache,now:()=>1700000060000});
 assert.equal(calls,1);assert.equal(second.fetchedAt,first.fetchedAt);assert.equal(second.cached,true);
});
test('proxy rejects arbitrary queries, paths and write methods',async()=>{
 for(const [path,method,status] of [['/api/weather?url=evil','GET',400],['/api/else','GET',404],['/api/weather','POST',405]]){
  assert.equal((await handleRequest(new Request(`https://app.test${path}`,{method}))).status,status);
 }
});
test('untrusted report values are escaped before HTML insertion',()=>{
 assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
});


test('cache storage failure never suppresses a successful source response',async()=>{
 const cache={async match(){throw new Error('Storage unavailable');},async put(){throw new Error('Storage full');}};
 const result=await getProduct('metar',{cache,fetcher:async()=>Response.json([{icaoId:'CYKF',rawOb:'METAR CYKF sample'}])});
 assert.equal(result.status,'ok');assert.equal(result.records.length,1);
});

test('one server error is retried, a second is reported as unavailable',async()=>{
 let calls=0;
 const good={icaoId:'CYKF',rawOb:'METAR CYKF 231700Z 10010KT 6SM OVC015 07/05 A2980'};
 const once=await getProduct('metar',{fetcher:async()=>++calls===1?new Response('bad gateway',{status:502}):Response.json([good])});
 assert.equal(once.status,'ok');assert.equal(calls,2);
 calls=0;
 const down=await getProduct('metar',{fetcher:async()=>{calls++;return new Response('',{status:502});}});
 assert.equal(down.status,'unavailable');assert.equal(calls,2);
});
