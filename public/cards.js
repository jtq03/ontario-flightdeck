// Pure HTML builders for the observation cards. No DOM access, so they can be tested directly.
import {number,ceiling,escapeHTML as e} from './weather.js';
import {densityAltitude,elevation} from './runways.js';
import {decodeReport,decodeWeather} from './decode.js';
import {pressureTrend,daylight,duration} from './trends.js';
import {parseVisibility} from './minimums.js';
export const COVERS={CLR:'Clear below 25,000 ft',SKC:'Sky clear',FEW:'Few clouds',SCT:'Scattered cloud',BKN:'Broken cloud',OVC:'Overcast',VV:'Sky obscured',CAVOK:'Ceiling and visibility OK',NSC:'No significant cloud',NCD:'No cloud detected'};
export const zulu=t=>new Date(t).toISOString().slice(11,16)+'Z';
const eastern=t=>new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto'}).format(t);
export function skyText(report){
 if(!report)return 'No observation available';
 const weather=(report.wxString||'').split(/\s+/).filter(Boolean).map(w=>decodeWeather(w)||w);
 return [COVERS[report.cover]||'Sky condition not reported',...weather.map(w=>w.charAt(0).toLowerCase()+w.slice(1))].join(', ');
}
export function windText(report){
 if(!number(report?.wspd))return 'Wind not reported';
 if(report.wspd===0)return 'Wind calm';
 const from=number(report.wdir)?`${String(report.wdir).padStart(3,'0')}°`:'Variable';
 return `${from} at ${report.wspd}${number(report.wgst)?`, gusting ${report.wgst}`:''} kt`;
}
const MARKS={ok:'<path d="m5 12.5 4.5 4.5L19 7"/>',outside:'<path d="M12 4v10m0 5v.1"/>',unknown:'<path d="M6 12h12"/>'};
export function minimumsCard(check){
 if(check.status==='unset')return `<div class="card-top"><h2>Your minimums</h2><button class="text-button" data-open="minimums-sheet">Set limits</button></div>`;
 const total=check.items.length;
 const title=check.outside?`${check.outside} of ${total} outside your minimums`:check.unknown?`${check.unknown} of ${total} can’t be checked`:'Within your minimums';
 const words={ok:'within',outside:'outside',unknown:'cannot be checked'};
 return `<div class="card-top"><h2>${title}</h2><button class="text-button" data-open="minimums-sheet">Edit</button></div><ul>${check.items.map(i=>`<li class="${i.status==='outside'?'outside-limit':i.status}"><svg class="mark" viewBox="0 0 24 24" role="img" aria-label="${words[i.status]}">${MARKS[i.status]}</svg><span>${i.label}<small>${i.kind==='max'?'Max':'Min'} ${i.limit.toLocaleString('en-CA')} ${i.unit}</small></span><strong>${e(i.actual)}</strong></li>`).join('')}</ul><p class="note">Latest report only. Not a go decision.</p>`;
}
export function dial(ends){
 const strips=ends.filter((r,i)=>ends.findIndex(o=>o.strip===r.strip)===i),longest=Math.max(...strips.map(s=>s.length),1);
 // Parallel runways are spread apart so each stays visible; this is a diagram, not an airport map.
 const shape=strips.map(s=>{const twins=strips.filter(o=>Math.abs(o.heading%180-s.heading%180)<3),offset=(twins.indexOf(s)-(twins.length-1)/2)*15,h=62+s.length/longest*56;return `<rect class="strip" data-strip="${s.strip}" x="${100+offset-5}" y="${100-h/2}" width="10" height="${h}" rx="2" transform="rotate(${s.heading.toFixed(1)} 100 100)"/>`;}).join('');
 const ticks=Array.from({length:36},(_,i)=>`<path d="M100 22v${i%9?4:8}" transform="rotate(${i*10} 100 100)"/>`).join('');
 return `<svg viewBox="0 0 200 200"><circle class="ring" cx="100" cy="100" r="80"/><g class="ticks">${ticks}</g>${shape}<text x="100" y="13">N</text><text x="192" y="105">E</text><text x="100" y="197">S</text><text x="8" y="105">W</text><g class="needle"><path d="M100 60 88 24q12 6 24 0Z"/></g></svg>`;
}
const kt=n=>Math.round(Math.abs(n));
export function runwayReadout(wind,selected){
 if(wind.state==='unknown')return '<h3>Wind not reported</h3>';
 if(wind.state==='variable')return `<h3>Variable wind</h3><p class="big">${wind.gust??wind.speed}<small>kt</small></p><p>Could be all crosswind on any runway.</p>`;
 if(wind.state==='calm')return '<h3>Calm</h3><p class="big">0<small>kt</small></p>';
 const r=wind.ends.find(x=>x.id===selected)||wind.ends[0],side=r.cross>0?'right':'left';
 return `<h3>Runway ${r.id}</h3><p class="big">${kt(r.cross)}<small>kt crosswind</small></p><p>${kt(r.cross)?`From the ${side}. `:''}${kt(r.head)} kt ${r.head<-.5?'<strong>tailwind</strong>':'headwind'}.</p>${r.gustCross===null?'':`<p class="gust">In gusts: ${kt(r.gustCross)} kt across, ${kt(r.gustHead)} kt ${r.gustHead<-.5?'tail':'head'}</p>`}`;
}
export function runwayChips(wind,selected){
 return wind.ends.map(r=>`<button class="chip" data-runway="${r.id}" aria-pressed="${r.id===selected}">${r.id}${wind.state==='wind'?`<small>${r.head<-.5?`${kt(r.head)} kt tail`:`${kt(r.cross)} kt across`}</small>`:''}</button>`).join('');
}
export function cloudPlot(report){
 if(!report)return '<p class="body">No observation available.</p>';
 const c=ceiling(report),layers=(report.clouds||[]).filter(l=>number(l.base)).map(l=>({...l}));
 if(number(report.vertVis))layers.push({cover:'VV',base:report.vertVis});
 const text=c.unit?`Ceiling ${c.value} ft above ground`:c.value==='None'?'No ceiling reported':'Ceiling not available';
 if(!layers.length)return `<p class="meta">${text}</p><p class="body" style="margin-bottom:0">${e(COVERS[report.cover]||'Sky condition not reported')}.</p>`;
 const low=c.unit?Number(c.value.replace(/[^\d]/g,'')):null;
 const top=Math.max(5000,...layers.map(l=>l.base))*1.12,scale=v=>Math.sqrt(v/top)*100;
 const grid=[500,1000,3000,5000,10000,20000].filter(v=>v<top&&(v!==500||top<9000)).map(v=>`<div class="grid" style="bottom:${scale(v)}%"><span>${v.toLocaleString('en-CA')}</span></div>`).join('');
 const width={FEW:22,SCT:42,BKN:62,OVC:100,VV:100};
 let previous=-99;
 const bars=layers.sort((a,b)=>a.base-b.base).map(l=>{const y=Math.max(scale(l.base),previous+17);previous=y;return `<div class="layer ${l.base===low&&['BKN','OVC','VV'].includes(l.cover)?'is-ceiling':''}" style="bottom:${Math.min(y,97)}%;--cover:${width[l.cover]||20}%"><i></i><span>${e(l.cover)} ${l.base.toLocaleString('en-CA')} ft</span></div>`;}).join('');
 return `<p class="meta">${text}</p><div class="cloud-plot">${grid}${bars}</div>`;
}
const tile=(label,value,unit,art,cls='')=>`<div class="tile ${cls}"><h2>${label}</h2><div class="value">${e(value)}${unit?`<small>${e(unit)}</small>`:''}</div>${art}</div>`;
// Each drawing is the reading: ridges fade out at the reported visibility, the needle sits on the altimeter
// setting, and the two dots close up as air nears saturation.
const RIDGES=[[15,8,15],[9,15,11],[6,22,8],[3,30,6],[1,38,4]];
function ridges(v){return `<svg class="art ridges" viewBox="0 0 320 58" preserveAspectRatio="none" aria-hidden="true">${RIDGES.map(([d,y,a],i)=>{const seen=v&&v.miles>=(d===15&&v.atLeast?6:d);return `<path class="${seen?'seen':'lost'}" style="--ink-mix:${28+i*18}%" d="M0 ${y+a}q${26+i*9}-${a*1.7} ${58+i*7}-${a*.7}t64 2 70-${a*.5} 60 ${a*.7}T320 ${y+3}V58H0Z"/>`;}).join('')}</svg>`;}
function pressureArt(altim){const inches=altim/33.8638866667,turn=Math.max(-80,Math.min(80,(inches-29.92)/1.2*80));return `<svg class="art" viewBox="0 0 140 62" aria-hidden="true"><path d="M16 56a54 54 0 0 1 108 0" class="arc"/>${[-80,-40,0,40,80].map(a=>`<path d="M70 6v${a?6:10}" transform="rotate(${a} 70 60)" class="tick"/>`).join('')}<path d="M67 58 70 14l3 44Z" transform="rotate(${turn.toFixed(1)} 70 60)" class="hand"/><circle cx="70" cy="58" r="5" class="hub"/></svg>`;}
function spreadArt(spread){const x=20+Math.min(1,Math.max(0,spread/12))*96;return `<svg class="art" viewBox="0 0 140 62" aria-hidden="true"><path d="M20 24h100" class="arc thin"/><path d="M20 24H${x}" class="gap"/><circle cx="20" cy="24" r="9" class="dew"/><circle cx="${x}" cy="24" r="6.5" class="air"/><text x="20" y="54">${spread}° apart</text></svg>`;}
export function tiles(report){
 const v=parseVisibility(report?.visib),has=number(report?.altim);
 const spread=number(report?.temp)&&number(report?.dewp)?Math.max(0,Math.round((report.temp-report.dewp)*10)/10):null;
 return tile('Visibility',report?.visib!=null&&report.visib!==''?report.visib:'—',v?'SM':'',ridges(v),'span')
 +tile('Altimeter',has?(report.altim/33.8638866667).toFixed(2):'—',has?'inHg':'',has?pressureArt(report.altim):'')
 +tile('Dew point',number(report?.dewp)?`${report.dewp}`.replace('-','−')+'°':'—','',spread===null?'':spreadArt(spread));
}
export function densityView(report,id){
 const da=densityAltitude(report,id),field=elevation(id);
 if(da===null)return '<p class="body">Needs temperature and altimeter.</p>';
 const low=Math.min(da,field,0)-300,high=Math.max(da,field)+500,y=v=>100-(v-low)/(high-low)*88,say=n=>n.toLocaleString('en-CA').replace('-','−');
 const a=y(da),b=y(field),near=Math.abs(a-b)<20,up=a<b;
 return `<div class="density" role="img" aria-label="Estimated density altitude ${say(da)} feet, field elevation ${say(field)} feet"><div class="field" style="top:${b}%"><span ${near&&!up?'class="above"':''}>Field ${say(field)} ft</span></div><div class="feels" style="top:${a}%"><strong>${say(da)}<small>ft</small></strong></div></div>`;
}
export function trendView(reports,failed){
 if(reports.length<2)return `<p class="body" style="margin-bottom:0">${failed?'Recent reports unavailable':'Not enough recent reports'}</p>`;
 const p=pressureTrend(reports),shown=reports.slice(-7);
 const peak=Math.max(12,...shown.map(r=>Math.max(r.wspd||0,r.wgst||0)));
 const bars=shown.map(r=>{const has=number(r.wspd),top=Math.max(r.wspd||0,r.wgst||0);return `<div><b>${has?r.wspd:'—'}</b>${number(r.wgst)?`<em><span class="visually-hidden">gusting </span>G${r.wgst}</em>`:''}<div class="bar" style="height:${has?top/peak*76:0}px;flex:none"><i style="height:${top?(r.wspd/top*100):0}%"></i></div>${zulu(r.obsTime*1000).slice(0,2)}Z</div>`;}).join('');
 return `${p?`<p class="trend-lead">Pressure ${p.label.toLowerCase()}${p.label==='Steady'?'':` ${Math.abs(p.change).toFixed(1)} hPa in 3 h`}</p>`:''}<div class="bars">${bars}</div>`;
}
export function daylightView(airport,now=Date.now()){
 const d=daylight(airport,now);
 if(!d)return '<p class="body">Daylight times unavailable.</p>';
 const next=d.night?`Night until ${eastern(now<d.dawn?d.dawn:daylight(airport,now+43200000).dawn)}`:`${duration(d.dusk-now)} until night`;
 const row=(label,t)=>`<div><dt>${label}</dt><dd>${eastern(t)} <small>${zulu(t)}</small></dd></div>`;
 return `<p class="trend-lead">${next}</p><div class="sun-bar" aria-hidden="true">${d.night?'':`<i style="left:${d.progress*100}%"></i>`}</div><dl class="sun-times">${row('Night ends',d.dawn)}${row('Sunset',d.sunset)}${row('Sunrise',d.sunrise)}${row('Night begins',d.dusk)}</dl>`;
}
export function reportView(raw,{format,product,selected}){
 const tokens=decodeReport(raw);
 if(format==='decoded')return `<dl class="decoded">${tokens.map(t=>`<div class="${t.change?'change':''}"><dt>${e(t.label)}<code>${e(t.token)}</code></dt><dd>${e(t.meaning)}</dd></div>`).join('')}</dl>`;
 const pick=tokens[selected];
 return `<div class="raw">${tokens.map((t,i)=>`${i?(t.change?'\n':' '):''}<button data-token="${i}" data-product="${product}" aria-pressed="${i===selected}">${e(t.token)}</button>`).join('')}</div><div class="explain" aria-live="polite">${pick?`<strong>${e(pick.label)}</strong>${e(pick.meaning)}`:''}</div>`;
}
