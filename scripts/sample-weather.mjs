import {AIRPORTS} from '../public/airports.js';
// Made-up weather for offline development only: `npm run dev:sample`.
// Shapes follow the NOAA AWC and Open-Meteo responses. Never deployed, never served by the Worker.
const HOUR=3600;
const STATIONS={
 calm:{CYKF:{wdir:250,wspd:9,temp:4,dewp:-1,altim:1018,visib:15,cover:'FEW',clouds:[{cover:'FEW',base:4500}]},
  CYXU:{wdir:230,wspd:7,temp:5,dewp:0,altim:1017.4,visib:15,cover:'CLR',clouds:[]},
  CYYZ:{wdir:260,wspd:11,temp:3,dewp:-2,altim:1018.6,visib:15,cover:'SCT',clouds:[{cover:'SCT',base:5000}]}},
 mixed:{CYKF:{wdir:300,wspd:14,wgst:23,temp:-3,dewp:-6,altim:1009,visib:'6+',cover:'BKN',clouds:[{cover:'SCT',base:1800},{cover:'BKN',base:3200}]},
  CYXU:{wdir:280,wspd:16,wgst:27,temp:-4,dewp:-5,altim:1008.2,visib:1.5,cover:'OVC',wxString:'-SN BLSN',clouds:[{cover:'OVC',base:900}]},
  CYYZ:{wdir:'VRB',wspd:3,temp:1,dewp:0,altim:1010.5,visib:5,cover:'OVC',wxString:'-RA BR',clouds:[{cover:'BKN',base:700},{cover:'OVC',base:1400}]}},
};
// Airports without hand-written conditions borrow one, so every page has something to show. Oshawa stays silent on purpose.
for(const set of Object.values(STATIONS)){const pool=Object.values(set);AIRPORTS.forEach((a,i)=>{if(!set[a.id]&&a.id!=='CYOO')set[a.id]={...pool[i%3],temp:pool[i%3].temp+i%4,dewp:pool[i%3].dewp-i%3};});}
const two=n=>String(n).padStart(2,'0');
const stamp=t=>{const d=new Date(t*1000);return two(d.getUTCDate())+two(d.getUTCHours())+two(d.getUTCMinutes())+'Z';};
const day=t=>{const d=new Date(t*1000);return two(d.getUTCDate())+two(d.getUTCHours());};
const temp=n=>(n<0?'M':'')+two(Math.abs(n));
const windText=r=>(typeof r.wdir==='number'?String(r.wdir).padStart(3,'0'):'VRB')+two(r.wspd)+(r.wgst?'G'+r.wgst:'')+'KT';
const visText=v=>v===1.5?'1 1/2SM':v==='6+'?'9SM':v+'SM';
const cloudText=r=>r.clouds.length?r.clouds.map(c=>c.cover+String(c.base/100).padStart(3,'0')).join(' '):'CLR';
function metar(id,base,obsTime){
 const raw=`METAR ${id} ${stamp(obsTime)} ${windText(base)} ${visText(base.visib)} ${base.wxString?base.wxString+' ':''}${cloudText(base)} ${temp(base.temp)}/${temp(base.dewp)} A${Math.round(base.altim/33.8638866667*100)} RMK SC4 SLP${String(Math.round(base.altim*10)%1000).padStart(3,'0')}`;
 return {icaoId:id,obsTime,metarType:'METAR',wxString:null,...base,rawOb:raw};
}
function records(set,now,hours){
 const last=Math.floor(now/HOUR)*HOUR;
 return Object.entries(set).flatMap(([id,base])=>Array.from({length:hours+1},(_,i)=>{
  const wspd=Math.max(0,base.wspd-(i*2)%7);
  return metar(id,{...base,wspd,wgst:base.wgst&&i<3?base.wgst-i*2:undefined,altim:Math.round((base.altim+i*.6)*10)/10,temp:base.temp+(i>3?1:0)},last-i*HOUR);
 }));
}
function taf(id,base,now){
 const from=Math.floor(now/HOUR)*HOUR-HOUR,to=from+24*HOUR,fm=from+6*HOUR,bec=from+13*HOUR,tempo=from+2*HOUR;
 const first={timeFrom:from,timeTo:fm,wdir:base.wdir,wspd:base.wspd,wgst:base.wgst,visib:'6+',clouds:base.clouds,wxString:null,fcstChange:null};
 return {icaoId:id,issueTime:new Date((from-1200)*1000).toISOString(),validTimeFrom:from,validTimeTo:to,
  rawTAF:`TAF ${id} ${stamp(from-1200)} ${day(from)}/${day(to)} ${windText(base)} P6SM ${cloudText(base)} TEMPO ${day(tempo)}/${day(fm)} 2SM -SN BKN012 FM${stamp(fm).slice(0,6)} 32018G28KT P6SM SCT030 BKN050 BECMG ${day(bec)}/${day(bec+2*HOUR)} 34008KT PROB30 ${day(bec+3*HOUR)}/${day(to)} 1SM BR OVC006 RMK NXT FCST BY ${two(new Date((from+6*HOUR)*1000).getUTCHours())}Z`,
  fcsts:[first,{timeFrom:tempo,timeTo:fm,fcstChange:'TEMPO',visib:2,wxString:'-SN',clouds:[{cover:'BKN',base:1200}]},
   {timeFrom:fm,timeTo:bec,fcstChange:'FM',wdir:320,wspd:18,wgst:28,visib:'6+',clouds:[{cover:'SCT',base:3000},{cover:'BKN',base:5000}]},
   {timeFrom:bec,timeTo:to,timeBec:bec+2*HOUR,fcstChange:'BECMG',wdir:340,wspd:8},
   {timeFrom:bec+3*HOUR,timeTo:to,fcstChange:'PROB',probability:30,visib:1,wxString:'BR',clouds:[{cover:'OVC',base:600}]}]};
}
function outlook(now){
 const start=Math.floor(now/86400)*86400,time=Array.from({length:48},(_,i)=>start+i*HOUR);
 return AIRPORTS.map(({lat:latitude,lon:longitude},n)=>({latitude,longitude,
  hourly_units:{time:'unixtime',temperature_2m:'°C',precipitation_probability:'%',precipitation:'mm'},
  hourly:{time,temperature_2m:time.map((_,i)=>Math.round((Math.sin((i-14)/24*2*Math.PI)*5-1+n%4)*10)/10),
   precipitation_probability:time.map((_,i)=>Math.max(0,Math.round(Math.sin(i/5)*70))),precipitation:time.map((_,i)=>Math.max(0,Math.round(Math.sin(i/5)*12)/10)),
   weather_code:time.map((_,i)=>[3,2,71,73,3,1,0][Math.floor(i/3)%7]),is_day:time.map(t=>{const h=new Date(t*1000).getUTCHours();return h>=13&&h<22?1:0;})}}));
}
export function sampleFetcher(name='mixed'){
 const set=STATIONS[name]||STATIONS.mixed;
 return async url=>{
  const now=Math.floor(Date.now()/1000),u=new URL(url);
  if(u.hostname==='api.open-meteo.com')return Response.json(outlook(now));
  if(u.pathname.endsWith('/taf'))return Response.json(Object.entries(set).map(([id,b])=>taf(id,b,now)));
  return Response.json(records(set,now,Number(u.searchParams.get('hours')||0)));
 };
}
