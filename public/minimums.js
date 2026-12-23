import {number,ceiling,minutesOld} from './weather.js';
import {runwayWinds} from './runways.js';
// Limits are only ever the ones the pilot typed in. There are no suggested values,
// and a condition that cannot be verified is never reported as within limits.
export const LIMITS=[
 {key:'wind',label:'Wind',unit:'kt',kind:'max',max:99},
 {key:'gust',label:'Gusts',unit:'kt',kind:'max',max:99},
 {key:'crosswind',label:'Crosswind',unit:'kt',kind:'max',max:60},
 {key:'ceiling',label:'Ceiling',unit:'ft',kind:'min',max:25000},
 {key:'visibility',label:'Visibility',unit:'SM',kind:'min',max:30},
];
export function cleanLimits(value){
 const out={};
 for(const l of LIMITS){const n=value?.[l.key];if(number(n)&&n>=0&&n<=l.max)out[l.key]=n;}
 return out;
}
export function parseVisibility(value){
 if(number(value))return {miles:value,atLeast:false};
 const text=String(value??'').trim().replace(/\s*SM$/,'');
 const m=text.match(/^([PM])?(?:(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?|(\d+)\/(\d+))(\+)?$/);
 if(!m||m[4]==='0'||m[6]==='0')return null;
 const miles=m[2]!==undefined?Number(m[2])+(m[3]?m[3]/m[4]:0):m[5]/m[6];
 return {miles,atLeast:m[1]==='P'||m[7]==='+',below:m[1]==='M'};
}
export function checkMinimums(report,airportId,limits,now=Date.now()){
 const set=cleanLimits(limits),active=LIMITS.filter(l=>l.key in set);
 const old=!report||minutesOld(report.obsTime,now)>90;
 const items=active.map(l=>{
  const limit=set[l.key],row=(status,actual)=>({...l,limit,status,actual});
  if(old)return row('unknown',report?'Report too old':'No report');
  const max=(value,text)=>row(value>limit?'outside':'ok',text);
  if(['wind','gust','crosswind'].includes(l.key)&&!number(report.wspd))return row('unknown','Not reported');
  const gust=number(report.wgst)?report.wgst:null,peak=Math.max(report.wspd,gust??0);
  if(l.key==='wind')return max(report.wspd,`${report.wspd} kt`);
  if(l.key==='gust')return max(peak,gust===null?'None reported':`${gust} kt`);
  if(l.key==='crosswind'){
   const w=runwayWinds(airportId,report);
   if(w.state==='calm')return max(0,'Calm');
   // Variable direction: any runway could see the full wind across it.
   if(w.state==='variable')return max(peak,`Up to ${peak} kt, variable`);
   const best=w.ends[0],cross=Math.abs(best.gustCross??best.cross);
   return max(Math.round(cross),`${Math.round(cross)} kt, runway ${best.id}`);
  }
  if(l.key==='ceiling'){
   const c=ceiling(report);
   if(c.value==='None')return row('ok','None reported');
   if(!c.unit)return row('unknown','Not reported');
   const feet=Number(c.value.replace(/[^\d]/g,''));
   return row(feet<limit?'outside':'ok',`${c.value} ft`);
  }
  const v=parseVisibility(report.visib);
  if(!v)return row('unknown','Not reported');
  const text=`${v.below?'Below ':''}${v.miles}${v.atLeast?'+':''} SM`;
  if(v.miles>=limit&&!(v.below&&v.miles===limit))return row('ok',text);
  return row(v.atLeast?'unknown':'outside',text);
 });
 const count=s=>items.filter(i=>i.status===s).length;
 const outside=count('outside'),unknown=count('unknown');
 return {items,outside,unknown,status:!items.length?'unset':outside?'outside':unknown?'unknown':'ok'};
}
