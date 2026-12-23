import {number,ceiling} from './weather.js';
export function weatherKind(report) {
 if (!report) return 'unknown';
 const wx=report.wxString||'';
 const covers=[report.cover,...(report.clouds||[]).map(c=>c.cover)];
 if(/TS/.test(wx))return 'storm';
 if(/SN|SG|PL|IC/.test(wx))return 'snow';
 if(/RA|DZ/.test(wx))return 'rain';
 if(/FG|BR|HZ|FU/.test(wx))return 'mist';
 if(covers.some(c=>['OVC','BKN','VV'].includes(c)))return 'cloud';
 if(covers.some(c=>['SCT','FEW'].includes(c)))return 'partly';
 if(covers.some(c=>['CLR','SKC','NSC','NCD','CAVOK'].includes(c)))return 'clear';
 return 'unknown';
}
export function modelKind(code) {
 if(!number(code))return 'unknown';
 if(code===0)return 'clear';if([1,2].includes(code))return 'partly';if(code===3)return 'cloud';
 if(code===45||code===48)return 'mist';if([95,96,99].includes(code))return 'storm';
 if([71,73,75,77,85,86].includes(code))return 'snow';
 if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return 'rain';return 'unknown';
}
export const kindLabel={clear:'Clear',partly:'Partly cloudy',cloud:'Cloudy',mist:'Mist / fog',rain:'Precipitation',snow:'Snow / ice',storm:'Thunderstorms',unknown:'Not reported'};
export function glyph(kind='unknown',night=false){
 const sun=night?'<circle cx="30" cy="25" r="15" fill="var(--glyph-moon)"/><path d="M30 10a15 15 0 0 0 0 30 21 21 0 0 1 0-30Z" fill="var(--chart-temp)"/>':'<circle cx="30" cy="25" r="17" fill="var(--glyph-halo)"/><circle cx="30" cy="25" r="11.5" fill="var(--glyph-sun)"/>';
 const cloud='<path d="M13 42a8 8 0 0 1 0-16h2a10 10 0 0 1 10-10 13 13 0 0 1 23 8 9 9 0 0 1 0 18Z" fill="var(--glyph-cloud)"/><path d="M13 42a8 8 0 0 1-8-8h52a9 9 0 0 1-9 8Z" fill="var(--glyph-shade)"/>';
 let content=kind==='clear'?sun:kind==='partly'?`<g transform="translate(13 -4) scale(.86)">${sun}</g><g transform="translate(-1 9) scale(.88)">${cloud}</g>`:cloud;
 if(kind==='rain')content+='<g stroke="var(--chart-rain)" stroke-width="3.4"><path d="m21 46-4 12m15-12-4 12m15-12-4 12"/></g>';
 if(kind==='snow')content+='<g fill="var(--glyph-shade)"><circle cx="18" cy="50" r="2.8"/><circle cx="30" cy="56" r="2.8"/><circle cx="42" cy="50" r="2.8"/></g>';
 if(kind==='storm')content+='<path d="m33 38-11 13h8l-4 11 16-16h-9l6-8Z" fill="var(--glyph-sun)"/>';
 if(kind==='mist')content+='<path d="M10 47h40v4H10Zm7 8h26v4H17Z" fill="var(--glyph-shade)"/>';
 if(kind==='unknown')content='<circle cx="30" cy="30" r="19" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="2 5"/><path d="M24 25a6 6 0 1 1 8 6l-2 3m0 6v1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>';
 return `<svg class="weather-glyph" viewBox="0 0 60 64" aria-hidden="true">${content}</svg>`;
}
export {skyScene} from './scene.js';
export function ceilingValue(report){const c=ceiling(report);return c.unit?Number(c.value.replaceAll(',','')):null;}
export function visualPeriods(taf, now=Date.now()){
 if(!taf || /\b(CNL|NIL)\b/.test(taf.rawTAF||'') || !number(taf.validTimeTo)||taf.validTimeTo*1000<=now)return [];
 return (taf.fcsts||[]).filter(p=>number(p.timeFrom)&&number(p.timeTo)&&p.timeTo*1000>now).map((p,index)=>({...p,index,kind:p.fcstChange||'BASE',conditional:['TEMPO','PROB'].includes(p.fcstChange)||number(p.probability),transition:p.fcstChange==='BECMG'}));
}
export function hourlyPoints(record,now=Date.now()){
 const start=Math.ceil(now/3600000)*3600;
 return (record?.hours||[]).filter(h=>number(h.time)&&h.time>=start).slice(0,24);
}
