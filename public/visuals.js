import {number,ceiling} from './weather.js';
export function weatherKind(report) {
 if (!report) return 'unknown';
 const wx=report.wxString||'';
 if(/TS/.test(wx))return 'storm';
 if(/SN|SG|PL|IC/.test(wx))return 'snow';
 if(/RA|DZ/.test(wx))return 'rain';
 if(/FG|BR|HZ|FU/.test(wx))return 'mist';
 if(['OVC','BKN','VV'].includes(report.cover))return 'cloud';
 if(['SCT','FEW'].includes(report.cover))return 'partly';
 if(['CLR','SKC','NSC','NCD','CAVOK'].includes(report.cover))return 'clear';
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
export function skyScene(){return `<svg class="sky-scene" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky-gradient" x2="0" y2="1"><stop stop-color="var(--sky-top)"/><stop offset=".62" stop-color="var(--sky-bottom)"/><stop offset="1" stop-color="var(--sky-horizon)"/></linearGradient><radialGradient id="sun-glow"><stop stop-color="#ffcaa0" stop-opacity=".55"/><stop offset="1" stop-color="#ffcaa0" stop-opacity="0"/></radialGradient><linearGradient id="land-gradient" x2="0" y2="1"><stop stop-color="var(--hill-front)"/><stop offset="1" stop-color="var(--hill-base)"/></linearGradient></defs><path fill="url(#sky-gradient)" d="M0 0h800v500H0z"/><circle cx="520" cy="279" r="153" fill="url(#sun-glow)"/><circle class="sky-sun" cx="520" cy="279" r="43" fill="#f4bc9d"/><g class="sky-moon" transform="translate(-70 0)" fill="#f5e3c6"><path d="M618 162a34 34 0 1 1-37-45 29 29 0 0 0 37 45Z"/><g class="stars"><circle cx="418" cy="68" r="1.6"/><circle cx="480" cy="172" r="1"/><circle cx="707" cy="75" r="1.8"/><circle cx="540" cy="44" r="1"/><path d="m680 197 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><circle cx="339" cy="157" r="1"/><circle cx="746" cy="220" r="1"/></g></g><g class="clouds-far" fill="#d2d4f0"><path d="M442 216c30-14 65-5 89-17 30-15 61-11 84-2 33 12 61-5 91 7 24 10 61 9 94 16H442Z"/><path d="M79 128c43-12 56-3 84-16 21-10 39-9 55 0 21 11 59 2 87 17H79Z"/></g><g class="clouds-near" fill="#e7e1f0"><path d="M376 270c20-12 50-8 69-16 29-13 38-23 72-18 27 4 32 17 63 13 27-3 50-7 75 9 28 17 64 6 104 16H376Z"/><path d="M-35 224c38-17 64-6 85-17 32-16 54-10 72 0 27 16 61 5 89 17H-35Z"/></g><g class="rain-streaks" stroke="#b7d9ed" stroke-width="2" opacity=".4"><path d="m480 265-15 40m52-34-16 40m64-42-15 40m62-38-16 40m63-40-15 40m61-38-15 40m60-40-15 40"/></g><path d="M0 353c90-30 130-3 226-23 98-20 128 25 223 7 142-28 208-8 351-36v199H0Z" fill="var(--hill-far)"/><path d="M0 388c145-61 221-6 358-34 178-36 259 28 442-13v159H0Z" fill="var(--hill-mid)"/><path d="M0 412c113-43 230 8 371-11 162-23 245-20 429 11v88H0Z" fill="url(#land-gradient)"/><g class="field-lines" fill="none" stroke="#c5c9d2" opacity=".16"><path d="M0 430q140-43 300-6t500 18M-30 463q260-47 430-8t450-2M336 401l-69 99M532 394l119 106"/></g><path d="M498 500h85l-29-106h-13Z" fill="var(--runway)"/><path d="m548 409 2 11m2 10 3 16m3 12 6 29" fill="none" stroke="#eee5d5" stroke-width="3" opacity=".75"/><g fill="#f2d9aa"><circle cx="535" cy="431" r="1.3"/><circle cx="531" cy="449" r="1.7"/><circle cx="525" cy="471" r="2"/><circle cx="563" cy="431" r="1.3"/><circle cx="570" cy="449" r="1.7"/><circle cx="579" cy="471" r="2"/></g><g class="airplane" transform="translate(650 307) rotate(-18)" fill="#f5e5ce"><path d="m0 0 22-4 16-12 4 1-9 12 22 1 7-5 3 1-4 8-8 1-25-3-15 9-4-1 10-10-16 2Z"/></g><g fill="var(--hill-base)"><path d="m76 410 6-16 6 16h-4v9h-4v-9Zm16 5 5-13 5 13h-3v7h-4v-7Zm618 6 8-21 8 21h-5v13h-6v-13Z"/></g></svg>`;}
export function ceilingValue(report){const c=ceiling(report);return c.unit?Number(c.value.replaceAll(',','')):null;}
export function visualPeriods(taf, now=Date.now()){
 if(!taf || /\b(CNL|NIL)\b/.test(taf.rawTAF||'') || !number(taf.validTimeTo)||taf.validTimeTo*1000<=now)return [];
 return (taf.fcsts||[]).filter(p=>number(p.timeFrom)&&number(p.timeTo)&&p.timeTo*1000>now).map((p,index)=>({...p,index,kind:p.fcstChange||'BASE',conditional:['TEMPO','PROB'].includes(p.fcstChange)||number(p.probability),transition:p.fcstChange==='BECMG'}));
}
export function hourlyPoints(record,now=Date.now()){
 const start=Math.ceil(now/3600000)*3600;
 return (record?.hours||[]).filter(h=>number(h.time)&&h.time>=start).slice(0,24);
}
