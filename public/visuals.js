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
 const sun=night?'<path d="M31 6a15 15 0 1 0 17 22A13 13 0 0 1 31 6Z" fill="#f4deb5"/>':'<circle cx="30" cy="24" r="11" fill="#f7bf84"/><g stroke="#f7bf84" stroke-width="2.5" stroke-linecap="round"><path d="M30 5v3m0 32v3M11 24h3m32 0h3M16 10l3 3m22 22 3 3M16 38l3-3m22-22 3-3"/></g>';
 const cloud='<path d="M14 41a10 10 0 0 1 0-20 15 15 0 0 1 27-4 12 12 0 1 1 4 24Z" fill="#d9ddf3"/><path d="M14 41a10 10 0 0 1-9-5h43a12 12 0 0 1-3 5Z" fill="#b8c2e4"/>';
 let content=kind==='clear'?sun:kind==='partly'?`<g transform="translate(8 -4) scale(.85)">${sun}</g><g transform="translate(0 8) scale(.9)">${cloud}</g>`:cloud;
 if(kind==='rain') content+='<g stroke="#75b8b5" stroke-width="3" stroke-linecap="round"><path d="m20 48-3 5m14-5-3 5m14-5-3 5"/></g>';
 if(kind==='snow')content+='<g fill="#e8f0ff"><circle cx="19" cy="50" r="2"/><circle cx="30" cy="54" r="2"/><circle cx="41" cy="50" r="2"/></g>';
 if(kind==='storm')content+='<path d="m32 40-9 12h8l-3 9 15-15h-10l5-6" fill="#f6c68c"/>';
 if(kind==='mist')content+='<g stroke="#b4c6df" stroke-width="2.5" stroke-linecap="round"><path d="M11 48h38M17 54h26"/></g>';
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
