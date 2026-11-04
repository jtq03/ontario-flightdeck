import {AIRPORTS, number, minutesOld, ageText, wind, ceiling, latest, tafState, escapeHTML as e, cardinal} from './weather.js';
import {weatherKind,glyph,skyScene} from './visuals.js';
import {getAtmosphere,applyAtmosphere} from './atmosphere.js';
import {hourlyView,aviationView} from './forecast.js';
const $ = selector=>document.querySelector(selector);
const storage = { get(key,fallback) {try {return JSON.parse(localStorage.getItem(key)) ?? fallback;} catch{return fallback;}}, set(key,value) {try{localStorage.setItem(key,JSON.stringify(value));}catch{}} };
let selected = storage.get('fd-default','CYKF');
if (!AIRPORTS.some(a=>a.id===selected)) selected='CYKF';
let auto = storage.get('fd-auto',true);
let products = storage.get('fd-weather',{});
let lastAttempt = 0, loading = false, attempted = false, offline = true;
let toastTimer;
let outlook=storage.get('fd-outlook',null),outlookSaved=true,modelLoading=false;
let forecastMode='hourly',hourIndex=0,periodIndex=0,forecastKey='';
let motion=storage.get('fd-motion',true);
document.documentElement.classList.toggle('still',!motion);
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
  const pressureHpa=parseFloat(value)*33.8638866667;
  const pressureRotation=Number.isFinite(pressureHpa)?Math.max(-90,Math.min(90,(pressureHpa-950)/100*180-90)):0;
  const mini={
    wind:'<svg class="wind-mini" viewBox="0 0 120 46" aria-hidden="true"><path d="M-15 12h60q22 0 22-7t-15-3M0 25h91q22 0 22 9t-17 5M-10 38h54"/></svg>',
    eye:'<svg class="visibility-mini" viewBox="0 0 120 46" aria-hidden="true"><path d="M0 38q25-14 55-3t65-7v18H0Z"/><path d="M0 25q45-9 67 0t53-8"/><path d="M10 10h100"/><circle cx="98" cy="10" r="3"/></svg>',
    cloud:'<svg class="ceiling-mini" viewBox="0 0 120 46" aria-hidden="true"><path d="M7 37h106M18 23h85M32 9h57"/><path d="m59 12-4 5h8l-4-5Zm0 21-4-5h8l-4 5Z" fill="currentColor"/><path d="M59 17v12"/></svg>',
    pressure:`<svg class="pressure-mini" viewBox="0 0 120 46" aria-hidden="true"><path d="M25 40a35 35 0 0 1 70 0"/><path d="M60 9v5M34 22l4 4m48-4-4 4"/><path d="M60 40V14" transform="rotate(${pressureRotation},60,40)" class="pressure-needle"/><circle cx="60" cy="40" r="3" fill="currentColor"/><text x="17" y="44" fill="currentColor" stroke="none" font-size="5">950</text><text x="94" y="44" fill="currentColor" stroke="none" font-size="5">1050</text></svg>`
  }[icon];
  return `<div class="metric metric-${icon}"><div class="metric-label"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>${label}<span>OBS</span></div><div class="metric-value">${e(value)}${unit?`<small>${e(unit)}</small>`:''}</div><div class="metric-detail">${e(detail)}</div><div class="metric-art">${mini}</div></div>`;
}
function renderForecast(taf){
 const key=[selected,forecastMode,hourIndex,periodIndex,products.taf?.fetchedAt,outlook?.fetchedAt,outlookSaved,modelLoading,staleProducts.has('taf'),Math.floor(Date.now()/300000)].join('|');
 if(key===forecastKey)return;forecastKey=key;
 const scroll=$('.hour-scroll')?.scrollLeft||0,tafScroll=$('.taf-periods')?.scrollLeft||0;
 $('#hourly-tab').setAttribute('aria-pressed',String(forecastMode==='hourly'));
 $('#aviation-tab').setAttribute('aria-pressed',String(forecastMode==='aviation'));
 const saved=outlookSaved||minutesOld(outlook?.fetchedAt)>60;
 $('#forecast-view').innerHTML=forecastMode==='hourly'?hourlyView(outlook?.records?.find(r=>r.icaoId===selected),{index:hourIndex,fetchedAt:outlook?.fetchedAt,saved,loading:modelLoading}):aviationView(taf,{index:periodIndex,saved:staleProducts.has('taf')});
 if($('.hour-scroll'))$('.hour-scroll').scrollLeft=scroll;
 if($('.taf-periods'))$('.taf-periods').scrollLeft=tafScroll;
}
async function refreshOutlook(){
 if(modelLoading)return;modelLoading=true;render();
 try{
  const base=(window.FLIGHTDECK_CONFIG?.apiBase||'').replace(/\/$/,'');
  const response=await fetch(`${base}/api/outlook`,{cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(!response.ok)throw new Error('Model unavailable');
  const data=await response.json();
  if(data.status!=='ok'||!Array.isArray(data.records)||!Number.isFinite(Date.parse(data.fetchedAt)))throw new Error('Invalid forecast');
  outlook=data;outlookSaved=false;storage.set('fd-outlook',outlook);
 }catch{outlookSaved=true;}finally{modelLoading=false;render();}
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
  const atmosphere=getAtmosphere(metar,airport);
  const {kind}=atmosphere,night=atmosphere.phase==='night';
  $('#conditions').className=`conditions card ${night?'night':'day'} kind-${kind}`;
  applyAtmosphere(document.documentElement,$('#conditions'),atmosphere);
  $('#scene-context').textContent=atmosphere.phaseLabel+' · '+(atmosphere.kind==='unknown'?'weather unavailable':atmosphere.kind==='snow'?'snow / ice':atmosphere.kind==='mist'?'mist / fog':atmosphere.kind==='storm'?'stormy':atmosphere.kind==='rain'?'rain':atmosphere.overcast?'cloud-covered':atmosphere.kind==='clear'?'clear sky':atmosphere.kind==='partly'?'partly cloudy':'cloudy');
  $('#conditions').style.setProperty('--wind-duration',`${Math.max(18,75-(metar?.wspd||0)*2)}s`);
  $('#hero-weather-icon').innerHTML=glyph(kind,night);
  $('#observation-badge').innerHTML=`<i></i> ${!metar?'UNAVAILABLE':staleProducts.has('metar')?'SAVED OBSERVATION':'OBSERVED · METAR'}`;
  $('#hero-wind').textContent=number(metar?.wspd)?metar.wspd===0?'Calm':`${cardinal(metar.wdir)} · ${metar.wspd} kt`:'—';
  $('#hero-wind-detail').textContent=wind(metar).detail;
  renderForecast(taf);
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
  loading=true;lastAttempt=Date.now();refreshOutlook();render();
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
$('#airports').addEventListener('click',event=>{const button=event.target.closest('[data-airport]');if(button){selected=button.dataset.airport;hourIndex=0;periodIndex=0;render();}});
$('#refresh').addEventListener('click',refresh);
$('#copy-metar').addEventListener('click',()=>copy(latest(products.metar?.records,selected,'metar')?.rawOb || ''));
$('#copy-airports').addEventListener('click',()=>copy(AIRPORTS.map(a=>a.id).join(' ')));
for(const [button,dialog] of [['settings-open','settings'],['about-open','about'],['install-help','install']]) $(`#${button}`).addEventListener('click',()=>$(`#${dialog}`).showModal());
$('#sky-art').innerHTML=skyScene();
$('#hourly-tab').addEventListener('click',()=>{forecastMode='hourly';render();});
$('#aviation-tab').addEventListener('click',()=>{forecastMode='aviation';render();});
$('#forecast-view').addEventListener('click',event=>{
 const hour=event.target.closest('[data-hour]'),period=event.target.closest('[data-period]');
 if(hour){hourIndex=Number(hour.dataset.hour);render();$(`[data-hour="${hourIndex}"]`)?.focus({preventScroll:true});}
 if(period){periodIndex=Number(period.dataset.period);render();$(`[data-period="${periodIndex}"]`)?.focus({preventScroll:true});}
});
$('#motion-enabled').checked=motion;
$('#motion-enabled').addEventListener('change',event=>{motion=event.target.checked;storage.set('fd-motion',motion);document.documentElement.classList.toggle('still',!motion);});
$('#default-airport').value=selected;$('#auto-refresh').checked=auto;
$('#default-airport').addEventListener('change',event=>{storage.set('fd-default',event.target.value);selected=event.target.value;render();});
$('#auto-refresh').addEventListener('change',event=>{auto=event.target.checked;storage.set('fd-auto',auto);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden && Date.now()-lastAttempt>60000)refresh();});
window.addEventListener('online',refresh);window.addEventListener('offline',render);
setInterval(()=>{clock();render();if(auto&&!document.hidden&&Date.now()-lastAttempt>=300000)refresh();},30000);
clock();render();refresh();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
