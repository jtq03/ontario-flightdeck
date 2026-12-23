import {number} from './weather.js';
import SunCalc from './vendor/suncalc.js';
export function recentReports(records,current,id,now=Date.now()){
 const seen=new Map();
 for(const r of [...(records||[]),current])if(r?.icaoId===id&&number(r.obsTime)&&r.obsTime*1000>now-6.5*3600000&&r.obsTime*1000<=now+300000)seen.set(r.obsTime,r);
 return [...seen.values()].sort((a,b)=>a.obsTime-b.obsTime);
}
export function pressureTrend(reports){
 const list=reports.filter(r=>number(r.altim)),last=list.at(-1);
 if(!last)return null;
 const target=last.obsTime-10800;
 const past=list.filter(r=>Math.abs(r.obsTime-target)<=2700).sort((a,b)=>Math.abs(a.obsTime-target)-Math.abs(b.obsTime-target))[0];
 if(!past)return null;
 const change=Math.round((last.altim-past.altim)*10)/10;
 return {change,label:change>=.5?'Rising':change<=-.5?'Falling':'Steady'};
}
// Canadian night runs from the end of evening civil twilight to the beginning of morning civil twilight.
export function daylight(airport,now=Date.now()){
 const t=SunCalc.getTimes(new Date(now),airport.lat,airport.lon);
 const times={dawn:+t.dawn,sunrise:+t.sunrise,sunset:+t.sunset,dusk:+t.dusk};
 if(!Object.values(times).every(Number.isFinite))return null;
 return {...times,night:now<times.dawn||now>=times.dusk,progress:Math.min(1,Math.max(0,(now-times.dawn)/(times.dusk-times.dawn)))};
}
export function duration(ms){const m=Math.max(0,Math.round(ms/60000));return m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60} min`;}
