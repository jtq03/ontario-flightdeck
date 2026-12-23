import {number} from './weather.js';
import {AIRPORTS} from './airports.js';
const field=id=>AIRPORTS.find(a=>a.id===id);
const rad=d=>d*Math.PI/180;
export const elevation=id=>field(id)?.elevation??null;
export function runwayEnds(id){
 return (field(id)?.strips||[]).flatMap(([low,high,heading,length],strip)=>[{id:low,heading,length,strip},{id:high,heading:(heading+180)%360,length,strip}]);
}
export function components(windFrom,speed,heading){
 const angle=rad(windFrom-heading);
 // Positive headwind is on the nose; positive crosswind comes from the right.
 return {head:Math.cos(angle)*speed,cross:Math.sin(angle)*speed};
}
export function runwayWinds(id,report){
 const ends=runwayEnds(id);
 if(!number(report?.wspd))return {state:'unknown',ends};
 if(report.wspd===0)return {state:'calm',ends:ends.map(r=>({...r,head:0,cross:0,gustCross:0,gustHead:0}))};
 if(!number(report.wdir))return {state:'variable',ends,speed:report.wspd,gust:number(report.wgst)?report.wgst:null};
 const gust=number(report.wgst)?Math.max(report.wgst,report.wspd):null;
 const rows=ends.map(r=>{
  const base=components(report.wdir,report.wspd,r.heading),g=gust===null?null:components(report.wdir,gust,r.heading);
  return {...r,...base,gustHead:g?.head??null,gustCross:g?.cross??null};
 }).sort((a,b)=>Math.abs(b.head-a.head)>.05?b.head-a.head:b.length-a.length);
 return {state:'wind',ends:rows,gust};
}
export function densityAltitude(report,id){
 const field=elevation(id);
 if(!number(report?.temp)||!number(report?.altim)||field===null)return null;
 const pressure=field+145366.45*(1-(report.altim/1013.25)**.190284);
 const isa=15-1.98*pressure/1000;
 return Math.round((pressure+118.8*(report.temp-isa))/50)*50;
}
