export const AIRPORTS = [
  {id:'CYKF', iata:'YKF', city:'Waterloo', name:'Region of Waterloo International', short:'Waterloo Intl.', home:true,lat:43.462,lon:-80.386},
  {id:'CYXU', iata:'YXU', city:'London', name:'London International', short:'London Intl.',lat:43.039,lon:-81.162},
  {id:'CYYZ', iata:'YYZ', city:'Toronto', name:'Toronto Pearson International', short:'Toronto Pearson',lat:43.679,lon:-79.629},
];
export const number = value => typeof value === 'number' && Number.isFinite(value);
export function minutesOld(timestamp, now=Date.now()) {
  if (timestamp == null) return Infinity;
  const time = typeof timestamp === 'number' ? timestamp*1000 : Date.parse(timestamp);
  return Number.isFinite(time) ? Math.max(0, Math.floor((now-time)/60000)) : Infinity;
}
export function ageText(timestamp, now=Date.now()) {
  const minutes = minutesOld(timestamp, now);
  if (!Number.isFinite(minutes)) return 'Time unavailable';
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes/60)}h ${minutes%60}m ago`;
}
export function wind(report) {
  if (!number(report?.wspd)) return {value:'—', detail:'Wind not reported'};
  if (report.wspd===0) return {value:'Calm', detail:'0 kt'};
  const direction = number(report.wdir) ? `${String(report.wdir).padStart(3,'0')}°T` : 'Variable';
  return {value:`${report.wspd}`, unit:'kt', detail:`${direction}${number(report.wgst)?` · gust ${report.wgst} kt`:''}`};
}
export function ceiling(report) {
  if (!report) return {value:'—', detail:'Ceiling unavailable'};
  const layers = (report.clouds || []).filter(c=>['BKN','OVC','VV'].includes(c.cover));
  const vv = number(report.vertVis) ? report.vertVis : null;
  const bases = layers.filter(c=>number(c.base)).map(c=>c.base);
  if(vv!==null) bases.push(vv);
  if (bases.length) return {value:Math.min(...bases).toLocaleString('en-CA'), unit:'ft', detail:'Above ground level'};
  if (layers.length || report.cover==='VV') return {value:'Unknown',detail:'Obscured / height missing'};
  if ((report.clouds || []).length || ['CLR','SKC','NSC','NCD','CAVOK','FEW','SCT'].includes(report.cover))
    return {value:'None',detail:'No ceiling reported'};
  return {value:'—',detail:'Sky condition unavailable'};
}
export function latest(records, id, product) {
  return (records || []).filter(r=>r.icaoId===id).sort((a,b)=>{
    const time = r => product==='metar' ? Number(r.obsTime)||0 : Date.parse(r.issueTime)||0;
    return time(b)-time(a);
  })[0] || null;
}
export function tafState(report, now=Date.now()) {
  if (!report) return {label:'Unavailable',warning:true};
  if (/\bCNL\b/.test(report.rawTAF)) return {label:'Cancelled',warning:true};
  if (/\bNIL\b/.test(report.rawTAF)) return {label:'Not available',warning:true};
  if (!number(report.validTimeTo) || !number(report.validTimeFrom)) return {label:'Validity unknown',warning:true};
  if(report.validTimeTo*1000<=now) return {label:'Expired',warning:true};
  if(report.validTimeFrom*1000>now) return {label:'Starts later',warning:true};
  return {label:'Within validity',warning:false};
}
export function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

export function cardinal(degrees){
 if(!number(degrees))return 'Variable';
 return ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(degrees/22.5)%16];
}
