import {AIRPORTS, number, minutesOld, ageText, wind, ceiling, latest, tafState, escapeHTML as e} from './weather.js';
const $ = selector=>document.querySelector(selector);
const storage = { get(key,fallback) {try {return JSON.parse(localStorage.getItem(key)) ?? fallback;} catch{return fallback;}}, set(key,value) {try{localStorage.setItem(key,JSON.stringify(value));}catch{}} };
let selected = storage.get('fd-default','CYKF');
if (!AIRPORTS.some(a=>a.id===selected)) selected='CYKF';
let auto = storage.get('fd-auto',true);
let products = storage.get('fd-weather',{});
let lastAttempt = 0, loading = false, attempted = false, offline = true;
let toastTimer;
const staleProducts = new Set(Object.keys(products));
const icons = {
wind:'<path d="M3 8h12a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h5"/>',
eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
cloud:'<path d="M6 17a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 1 1 1 10H6Z"/>',
pressure:'<path d="M5 19a9 9 0 1 1 14 0M12 12l4-5M8 20h8"/><circle cx="12" cy="12" r="2"/>',
};
function time(value, date=false) {
  if(value==null) return 'Time unavailable';
  const d=typeof value==='number'?new Date(value*1000):new Date(value);
  if(!Number.isFinite(d.getTime()))return 'Time unavailable';
  return (date ? `${d.getUTCDate()} ${d.toLocaleString('en-CA',{month:'short',timeZone:'UTC'})} · `:'') + d.toISOString().slice(11,16)+'Z';
}
function clock(){
  $('#zulu-clock').textContent=new Date().toISOString().slice(11,16)+' Z';
  $('#local-clock').textContent=new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto',timeZoneName:'short'}).format(new Date());
}
function metric(label, icon, value, unit, detail) {
  return `<div class="metric"><div class="metric-label"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>${label}</div><div class="metric-value">${e(value)}${unit?`<small>${e(unit)}</small>`:''}</div><div class="metric-detail">${e(detail)}</div></div>`;
}
function sourceLine(product) {
  const p=products[product];
  if(!p?.fetchedAt) return 'Source unavailable';
  return `${staleProducts.has(product)?'Saved copy · ':''}Source checked ${time(p.fetchedAt,true)} · ${ageText(p.fetchedAt)}`;
}
function render(){
  const airport=AIRPORTS.find(a=>a.id===selected);
  const metar=latest(products.metar?.records,selected,'metar');
  const taf=latest(products.taf?.records,selected,'taf');
  $('#airports').innerHTML=AIRPORTS.map(a=>{
    const m=latest(products.metar?.records,a.id,'metar');
    return `<button class="airport-tab" data-airport="${a.id}" aria-pressed="${selected===a.id}" aria-label="${a.city}, ${a.id}"><strong>${a.city}</strong>${a.home?'<span class="home-tag">HOME BASE</span>':''}<span class="airport-id">${a.id} / ${a.iata}</span><span class="airport-mini">${number(m?.temp)?e(m.temp)+'°':'—'}</span></button>`;
  }).join('');
  $('#airport-code').textContent=`${airport.id} / ${airport.iata}`;
  $('#airport-title').textContent=airport.city;
  $('#airport-name').textContent=airport.name;
  $('#temperature').innerHTML=`${number(metar?.temp)?e(metar.temp):'—'}<span>°C</span>`;
  const covers={CLR:'Clear (automated)',SKC:'Sky clear',FEW:'Few clouds',SCT:'Scattered clouds',BKN:'Broken cloud',OVC:'Overcast',VV:'Sky obscured',CAVOK:'CAVOK',NSC:'No significant cloud',NCD:'No cloud detected'};
  $('#sky').textContent=metar ? [covers[metar.cover]||'See full observation', metar.wxString].filter(Boolean).join(' · ') : 'Observation unavailable';
  $('#wind-arrow').style.transform=`rotate(${number(metar?.wdir)?metar.wdir:0}deg)`;
  $('#wind-arrow').style.opacity=number(metar?.wdir)&&metar.wspd>0?'1':'.2';
  $('#observation-age').textContent=metar?`${metar.metarType||'METAR'} · ${ageText(metar.obsTime)}${minutesOld(metar.obsTime)>90?' · OLD':''}${staleProducts.has('metar')?' · SAVED':''}`:'No observation received';
  $('#observation-time').textContent=metar?time(metar.obsTime,true):'—';
  const w=wind(metar), c=ceiling(metar);
  const alt=number(metar?.altim)? (metar.altim/33.8638866667).toFixed(2) : '—';
  const vis=metar?.visib != null && metar.visib!==''?String(metar.visib):'—';
  $('#metrics').innerHTML=[metric('Wind','wind',w.value,w.unit,w.detail),metric('Visibility','eye',vis,vis==='—'?'':'SM','Reported surface visibility'),metric('Ceiling','cloud',c.value,c.unit,c.detail),metric('Altimeter','pressure',alt,alt==='—'?'':'inHg',number(metar?.altim)?`${Math.round(metar.altim)} hPa`:'Pressure not reported')].join('');
  $('#metar-raw').textContent=metar?.rawOb || (products.metar?.status==='ok'?'No recent METAR / SPECI returned for this airport.':'METAR feed unavailable. Open CFPS for current weather.');
  $('#metar-fetch').textContent=`${sourceLine('metar')}${number(metar?.dewp)?` · Dew point ${metar.dewp}°C`:''}`;
  $('#copy-metar').disabled=!metar;
  const state=tafState(taf);
  $('#taf-status').textContent=state.label;
  $('#taf-status').className=`pill ${state.warning?'warning':'neutral'}`;
  $('#taf-issued').textContent=taf?`Issued ${time(taf.issueTime,true)} · ${sourceLine('taf')}`:sourceLine('taf');
  $('#taf-validity').textContent=taf ? `Valid ${time(taf.validTimeFrom,true)} → ${time(taf.validTimeTo,true)}` : '';
  $('#taf-raw').textContent=taf?.rawTAF?.replace(/\s+(?=FM\d{6}|TEMPO\b|BECMG\b|PROB\d{2}\b|RMK\b)/g,'\n') || (products.taf?.status==='ok'?'No TAF returned for this airport. Not every airport always has an available forecast.':'TAF feed unavailable. Open CFPS for current forecasts.');
  const warnings=[];
  if(offline && attempted) warnings.push('Connection failed. Any reports shown are saved copies, not newly retrieved weather.');
  else if(staleProducts.size) warnings.push([...staleProducts].map(p=>`${p.toUpperCase()}: ${products[p]?.records?.length?'showing saved reports':'feed unavailable'}. A current source check is unavailable.`).join(' '));
  if(metar && minutesOld(metar.obsTime)>90) warnings.push('This observation is over 90 minutes old. Check the official source for a newer report.');
  if(metar && typeof metar.obsTime==='number' && metar.obsTime*1000>Date.now()+300000) warnings.push('Observation time is in the future. Check your device clock and the source report.');
  if(taf && state.warning) warnings.push(`TAF: ${state.label.toLowerCase()}. Check issue and validity times.`);
  $('#data-warning').hidden=!warnings.length;
  $('#data-warning').textContent=warnings.join(' ');
  const sourceTimes=Object.values(products).map(p=>Date.parse(p.fetchedAt)).filter(Number.isFinite);
  let status=loading?'Checking weather sources…': offline&&attempted?'Connection unavailable · saved reports only':staleProducts.size?'Some reports are saved copies':sourceTimes.length?`Source checked ${ageText(new Date(Math.min(...sourceTimes)).toISOString())} · NOAA AWC`:'No weather loaded yet';
  if(!navigator.onLine)status='Offline · saved reports only';
  $('#connection-status').textContent=status;
  $('#connection-status').classList.toggle('warn',offline||staleProducts.size>0||!navigator.onLine);
  $('#refresh').disabled=loading;
  $('#refresh span').textContent=loading?'Checking':'Refresh';
}
async function refresh(){
  if(loading)return;
  loading=true;lastAttempt=Date.now();render();
  try {
    const base=(window.FLIGHTDECK_CONFIG?.apiBase || '').replace(/\/$/,'');
    const res=await fetch(`${base}/api/weather`,{cache:'no-store',signal:AbortSignal.timeout(18000)});
    if(!res.ok)throw new Error('Source unavailable');
    const body=await res.json();
    if(!body.products || !['metar','taf'].every(p=>['ok','unavailable'].includes(body.products[p]?.status)))throw new Error('Invalid response');
    for(const p of ['metar','taf']) {
      if(body.products[p].status==='ok'&&Array.isArray(body.products[p].records)&&Number.isFinite(Date.parse(body.products[p].fetchedAt))){products[p]=body.products[p];staleProducts.delete(p);}
      else staleProducts.add(p);
    }
    offline=false;storage.set('fd-weather',products);
  }catch{offline=true;['metar','taf'].forEach(p=>staleProducts.add(p));}
  finally{loading=false;attempted=true;render();}
}
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3500);}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copied to clipboard');}catch{toast('Copy unavailable. Select and copy the original report.');}}
$('#airports').addEventListener('click',event=>{const button=event.target.closest('[data-airport]');if(button){selected=button.dataset.airport;render();}});
$('#refresh').addEventListener('click',refresh);
$('#copy-metar').addEventListener('click',()=>copy(latest(products.metar?.records,selected,'metar')?.rawOb || ''));
$('#copy-airports').addEventListener('click',()=>copy(AIRPORTS.map(a=>a.id).join(' ')));
for(const [button,dialog] of [['settings-open','settings'],['about-open','about'],['install-help','install']]) $(`#${button}`).addEventListener('click',()=>$(`#${dialog}`).showModal());
$('#default-airport').value=selected;$('#auto-refresh').checked=auto;
$('#default-airport').addEventListener('change',event=>{storage.set('fd-default',event.target.value);selected=event.target.value;render();});
$('#auto-refresh').addEventListener('change',event=>{auto=event.target.checked;storage.set('fd-auto',auto);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden && Date.now()-lastAttempt>60000)refresh();});
window.addEventListener('online',refresh);window.addEventListener('offline',render);
setInterval(()=>{clock();render();if(auto&&!document.hidden&&Date.now()-lastAttempt>=300000)refresh();},30000);
clock();render();refresh();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
