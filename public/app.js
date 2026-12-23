import {AIRPORTS,HOME,number,minutesOld,ageText,latest,tafState,escapeHTML as e} from './weather.js';
import {skyScene,landmark} from './scene.js';
import {getAtmosphere,applyAtmosphere} from './atmosphere.js';
import {hourlyView,aviationView} from './forecast.js';
import {runwayWinds} from './runways.js';
import {LIMITS,checkMinimums,cleanLimits} from './minimums.js';
import {recentReports} from './trends.js';
import {skyText,windText,minimumsCard,dial,runwayReadout,runwayChips,cloudPlot,tiles,densityView,trendView,daylightView,reportView,zulu} from './cards.js';
import {deckGestures,slide,openSheet,setupSheet} from './gestures.js';
import {playLaunch} from './launch.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const storage={get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}};
const known=id=>AIRPORTS.some(a=>a.id===id);
let pinned=storage.get('fd-pinned',['CYXU','CYYZ']);
pinned=[HOME,...new Set((Array.isArray(pinned)?pinned:[]).filter(id=>known(id)&&id!==HOME))];
let selected=HOME,view='sky';
// The strip shows pinned airports, plus the open one if it is not pinned.
const strip=()=>[...pinned,...(pinned.includes(selected)?[]:[selected])];
let auto=storage.get('fd-auto',true),motion=storage.get('fd-motion',true),limits=cleanLimits(storage.get('fd-minimums',{}));
let products=storage.get('fd-weather',{});if(!products||typeof products!=='object')products={};
let outlook=storage.get('fd-outlook',null),outlookSaved=true,modelLoading=false;
let history=storage.get('fd-history',null),historyFailed=false;
let lastAttempt=0,loading=null,attempted=false,offline=false;
let forecastMode='hourly',hourIndex=0,periodIndex=0;
let format=storage.get('fd-format','original');if(!['original','decoded'].includes(format))format='original';
let tokens={metar:null,taf:null},runway=null,needleAngle=null,dialFor=null,artFor=null;
const stale=new Set(Object.keys(products));
const base=(window.FLIGHTDECK_CONFIG?.apiBase||'').replace(/\/$/,'');
const airport=()=>AIRPORTS.find(a=>a.id===selected);
const metarNow=()=>latest(products.metar?.records,selected,'metar'),tafNow=()=>latest(products.taf?.records,selected,'taf');

// Only touch the DOM when markup changed, so focus, scroll and transitions survive the 30 second tick.
const written=new WeakMap();
function html(el,value){if(written.get(el)===value)return false;written.set(el,value);el.innerHTML=value;return true;}
function text(el,value){if(el.textContent!==value)el.textContent=value;}
const stamp=t=>{const ms=typeof t==='number'?t*1000:Date.parse(t);return Number.isFinite(ms)?`${new Date(ms).getUTCDate()} ${new Date(ms).toLocaleString('en-CA',{month:'short',timeZone:'UTC'})}, ${zulu(ms)}`:'time unavailable';};

function renderChrome(){
 const bar=$('#airports'),ids=strip();
 const changed=html(bar,`<span class="thumb"></span>${ids.map(id=>`<button data-airport="${id}">${AIRPORTS.find(a=>a.id===id).city}<b></b></button>`).join('')}`);
 let active;
 for(const button of bar.querySelectorAll('button')){
  const m=latest(products.metar?.records,button.dataset.airport,'metar'),on=button.dataset.airport===selected;
  button.setAttribute('aria-pressed',String(on));if(on)active=button;
  text(button.querySelector('b'),number(m?.temp)?`${Math.round(m.temp)}°`.replace('-','−'):'');
 }
 const thumb=bar.firstChild,x=active.offsetLeft,w=active.offsetWidth;
 if(changed)thumb.style.transition='none';
 thumb.style.width=`${w}px`;thumb.style.transform=`translateX(${x}px)`;
 if(changed){thumb.offsetWidth;thumb.style.transition='';}
 const target=x-(bar.clientWidth-w)/2;
 if(changed||bar.dataset.at!==selected){bar.dataset.at=selected;bar.scrollTo({left:target,behavior:changed?'auto':'smooth'});}
}
// Rotation or a resized window changes what fits, so centre the open airport again.
addEventListener('resize',()=>{$('#airports').dataset.at='';renderChrome();});
const thumbnail=art=>`<svg class="stamp" viewBox="508 542 208 168" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M400 400h400v400H400Z" fill="var(--scene-bottom)"/><circle cx="668" cy="604" r="64" fill="var(--scene-horizon)"/><circle cx="668" cy="604" r="30" fill="var(--scene-sun)"/><path d="M400 678q140-16 400-4v80H400Z" fill="var(--scene-hill-far)"/>${landmark(art)}<path d="M400 690h400v80H400Z" fill="var(--scene-hill-front)"/></svg>`;
function renderAirportList(){
 html($('#airport-list'),AIRPORTS.map(a=>{
  const m=latest(products.metar?.records,a.id,'metar'),on=pinned.includes(a.id);
  const detail=m?`${number(m.wspd)?m.wspd?`${number(m.wdir)?String(m.wdir).padStart(3,'0')+'°':'Variable'} ${m.wspd}${number(m.wgst)?`G${m.wgst}`:''} kt`:'Calm':'Wind not reported'}`:'No report';
  return `<li><button class="pick" data-pick="${a.id}" ${a.id===selected?'aria-current="true"':''}>${thumbnail(a.art)}<span><strong>${a.city}</strong><small>${a.id}, ${detail}</small></span><b>${number(m?.temp)?`${Math.round(m.temp)}°`.replace('-','−'):''}</b></button>${a.id===HOME?'<span class="pin home"><span class="visually-hidden">Home airport, always pinned</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 11 8-7 8 7v9h-5v-6H9v6H4Z"/></svg></span>':`<button class="pin" data-pin="${a.id}" aria-pressed="${on}" aria-label="Pin ${a.city}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.8l6-.8Z"/></svg></button>`}</li>`;
 }).join(''));
}
function openAirports(){renderAirportList();openSheet($('#airports-sheet'));}
function togglePin(id){
 pinned=pinned.includes(id)?pinned.filter(p=>p!==id):[...pinned,id];storage.set('fd-pinned',pinned.filter(p=>p!==HOME));
 navigator.vibrate?.(8);render();$(`[data-pin="${id}"]`)?.focus({preventScroll:true});
}
function renderSky(metar){
 if(artFor!==selected){artFor=selected;$('#sky-art').innerHTML=skyScene(airport().art);}
 const state=getAtmosphere(metar,airport());
 applyAtmosphere(root,$('#sky'),state);
 $('#sky').style.setProperty('--wind-duration',`${Math.max(18,75-(metar?.wspd||0)*2)}s`);
 storage.set('fd-theme',{phase:state.phase,vars:state.vars});
}
function renderHero(metar){
 const a=airport();
 text($('#airport-title'),`${a.name} ${a.id}`);
 html($('#temperature'),number(metar?.temp)?`${Math.round(metar.temp)<0?'<span class="minus">−</span>':''}${Math.abs(Math.round(metar.temp))}<sup>°</sup>`:'—');
 text($('#sky-text'),attempted||metar?skyText(metar):'');
 text($('#hero-wind'),metar?windText(metar):'');
 const saved=stale.has('metar'),old=metar&&minutesOld(metar.obsTime)>90;
 const label=loading?'Checking':metar?`${saved?`Saved copy, ${ageText(metar.obsTime).toLowerCase()}`:ageText(metar.obsTime)}${old?', old':''}`:'No report';
 text($('#freshness-text'),label);
 const button=$('#refresh');button.classList.toggle('loading',!!loading);button.classList.toggle('warn',!loading&&(saved||old||!metar));
}
const localTime=new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto',timeZoneName:'short'});
function clock(){text($('#zulu-clock'),zulu(Date.now()));text($('#local-clock'),localTime.format(new Date()));setTimeout(clock,60050-Date.now()%60000);}
function renderWarnings(metar,taf){
 const warnings=[],off=!navigator.onLine||offline;
 if(attempted&&off)warnings.push(metar?'No connection. Showing saved copies.':'No connection.');
 else if(attempted&&stale.size)warnings.push([...stale].map(p=>`${p.toUpperCase()}: ${products[p]?.records?.length?'showing saved reports':'feed unavailable'}.`).join(' '));
 if(metar&&minutesOld(metar.obsTime)>90)warnings.push('This observation is over 90 minutes old. Check CFPS for a newer one.');
 if(number(metar?.obsTime)&&metar.obsTime*1000>Date.now()+300000)warnings.push('Observation time is in the future. Check your device clock.');
 if(taf&&tafState(taf).warning)warnings.push(`TAF ${tafState(taf).label.toLowerCase()}.`);
 $('#data-warning').hidden=!warnings.length;text($('#data-warning'),warnings.join(' '));
}
function renderRunways(metar){
 const old=!metar||minutesOld(metar.obsTime)>90,wind=runwayWinds(selected,old?null:metar);
 if(!wind.ends.some(r=>r.id===runway?.id&&runway.airport===selected))runway=null;
 const pick=runway?.id||wind.ends[0].id;
 if(dialFor!==selected){dialFor=selected;$('#runway-dial').innerHTML=dial(wind.ends);needleAngle=null;}
 const strip=wind.ends.find(r=>r.id===pick).strip,steady=wind.state==='wind';
 for(const r of $$('#runway-dial .strip'))r.classList.toggle('on',Number(r.dataset.strip)===strip);
 const needle=$('#runway-dial .needle');needle.style.transformOrigin='100px 100px';needle.style.opacity=steady?'1':'0';
 if(steady){needleAngle=needleAngle===null?metar.wdir:needleAngle+((metar.wdir-needleAngle)%360+540)%360-180;needle.style.transform=`rotate(${needleAngle}deg)`;}
 html($('#runway-readout'),metar&&old?'<h3>Report too old</h3>':runwayReadout(wind,pick));
 html($('#runway-chips'),runwayChips(wind,pick));
}
function renderFlight(metar){
 renderRunways(metar);renderChecklist();
 html($('#minimums'),minimumsCard(checkMinimums(metar,selected,limits)));
 html($('#density'),densityView(metar,selected));html($('#daylight'),daylightView(airport()));
}
function renderNow(metar){
 renderHero(metar);
 html($('#clouds'),cloudPlot(metar));html($('#metrics'),tiles(metar));
 html($('#trend'),trendView(recentReports(history?.records,metar,selected),historyFailed));
}
function renderForecast(taf){
 const hourly=forecastMode==='hourly',el=$('#forecast-view');
 $('#hourly-tab').setAttribute('aria-pressed',String(hourly));$('#aviation-tab').setAttribute('aria-pressed',String(!hourly));
 $('#hourly-tab').parentElement.querySelector('.thumb').style.setProperty('--index',hourly?0:1);
 const before=el.querySelector('.hour-scroll,.taf-periods'),left=before?.scrollLeft||0,kind=before?.className;
 const changed=html(el,hourly?hourlyView(outlook?.records?.find(r=>r.icaoId===selected),{index:hourIndex,fetchedAt:outlook?.fetchedAt,saved:outlookSaved||minutesOld(outlook?.fetchedAt)>60,loading:modelLoading}):aviationView(taf,{index:periodIndex,saved:stale.has('taf')}));
 const after=el.querySelector('.hour-scroll,.taf-periods');if(changed&&after&&after.className===kind)after.scrollLeft=left;
}
const source=p=>products[p]?.fetchedAt?`${stale.has(p)?`Saved copy from ${ageText(products[p].fetchedAt).toLowerCase()}`:''}`:'Source unavailable';
function renderReports(metar,taf){
 for(const b of $$('[data-format]'))b.setAttribute('aria-pressed',String(b.dataset.format===format));
 $('[data-format]').parentElement.querySelector('.thumb').style.setProperty('--index',format==='original'?0:1);
 const state=tafState(taf);text($('#taf-status'),state.label);$('#taf-status').className=`pill ${state.warning?'warning':''}`;
 text($('#metar-meta'),metar?[`${stamp(metar.obsTime)}, ${ageText(metar.obsTime).toLowerCase()}`,source('metar')].filter(Boolean).join('. '):source('metar'));
 text($('#taf-meta'),taf?[`${stamp(taf.validTimeFrom)} to ${stamp(taf.validTimeTo)}`,source('taf')].filter(Boolean).join('. '):source('taf'));
 for(const [p,raw] of [['metar',metar?.rawOb],['taf',taf?.rawTAF]]){
  html($(`#${p}-report`),raw?reportView(raw,{format,product:p,selected:tokens[p]}):`<p class="body">${products[p]?.status==='ok'?`No recent ${p.toUpperCase()} for this airport.`:`${p.toUpperCase()} feed unavailable.`} Check CFPS.</p>`);
  $(`[data-copy=${p}]`).disabled=!raw;const share=$(`[data-share=${p}]`);share.hidden=!navigator.share;share.disabled=!raw;
 }
}
// A half-finished checklist from an earlier flight is worse than an empty one, so ticks expire.
const CHECK_LIFE=3*3600000;
const CHECKS=[
 {id:'metar',title:'METAR and TAF',view:'reports'},
 {id:'gfa',title:'Graphic area forecast',url:'https://plan.navcanada.ca/gfa/'},
 {id:'winds',title:'Upper winds',url:'https://plan.navcanada.ca/wxrecall/'},
 {id:'sigmet',title:'SIGMETs, AIRMETs and PIREPs',url:'https://plan.navcanada.ca/wxrecall/'},
 {id:'notam',title:'NOTAMs',url:'https://plan.navcanada.ca/wxrecall/'},
 {id:'radar',title:'Weather radar',url:'https://weather.gc.ca/?layers=radar'},
 {id:'cameras',title:'Weather cameras',url:'https://spaces.navcanada.ca/'},
];
function ticks(){const saved=storage.get('fd-checks',{}),out={};for(const c of CHECKS){const t=saved?.[c.id];if(number(t)&&t<=Date.now()&&Date.now()-t<CHECK_LIFE)out[c.id]=t;}return out;}
function renderChecklist(){
 const done=ticks(),count=Object.keys(done).length,list=$('#checklist');
 text($('#checklist-meta'),`${count} of ${CHECKS.length}`);
 $('#checklist-reset').disabled=!count;
 html(list,CHECKS.map(c=>{const inner=`<span><strong>${c.title}</strong></span><svg viewBox="0 0 24 24" aria-hidden="true">${c.url?'<path d="M8 16 17 7m-8 0h8v8"/>':'<path d="m9 5 7 7-7 7"/>'}</svg>`;return `<li><button class="check" role="checkbox" data-check="${c.id}" aria-label="${c.title} reviewed"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg></span></button>${c.url?`<a href="${c.url}" target="_blank" rel="noopener noreferrer">${inner}</a>`:`<button class="go" data-go="${c.view}">${inner}</button>`}</li>`;}).join(''));
 for(const b of list.querySelectorAll('.check'))b.setAttribute('aria-checked',String(b.dataset.check in done));
}
function render(){
 const metar=metarNow(),taf=tafNow();
 renderChrome();renderSky(metar);renderNow(metar);renderWarnings(metar,taf);
 if(view==='forecast')renderForecast(taf);if(view==='flight')renderFlight(metar);if(view==='reports')renderReports(metar,taf);
 if($('#airports-sheet').open)renderAirportList();
 const set=Object.keys(limits).length;text($('#minimums-summary'),set?`${set} set`:'Not set');text($('#airports-summary'),`${pinned.length} pinned`);
}

async function getJSON(path){
 const response=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(18000)});
 if(!response.ok)throw new Error('Source unavailable');return response.json();
}
async function refreshOutlook(){
 modelLoading=true;
 try{
  const data=await getJSON('/api/outlook');
  if(data.status!=='ok'||!Array.isArray(data.records)||!Number.isFinite(Date.parse(data.fetchedAt)))throw new Error('Invalid forecast');
  outlook=data;outlookSaved=false;storage.set('fd-outlook',data);
 }catch{outlookSaved=true;}finally{modelLoading=false;render();}
}
async function refreshHistory(){
 try{
  const data=await getJSON('/api/history');
  if(data.status!=='ok'||!Array.isArray(data.records))throw new Error('Invalid history');
  history=data;historyFailed=false;storage.set('fd-history',data);
 }catch{historyFailed=true;}finally{render();}
}
async function refreshReports(){
 try{
  const body=await getJSON('/api/weather');
  if(!body.products||!['metar','taf'].every(p=>['ok','unavailable'].includes(body.products[p]?.status)))throw new Error('Invalid response');
  for(const p of ['metar','taf']){
   const next=body.products[p];
   if(next.status==='ok'&&Array.isArray(next.records)&&Number.isFinite(Date.parse(next.fetchedAt))){products[p]=next;stale.delete(p);}else stale.add(p);
  }
  offline=false;storage.set('fd-weather',products);
 }catch{offline=true;stale.add('metar');stale.add('taf');}
 finally{loading=null;attempted=true;render();}
}
function refresh(){
 if(loading)return loading;
 lastAttempt=Date.now();
 loading=refreshReports();
 if(!modelLoading)refreshOutlook();
 refreshHistory();render();
 return loading;
}

function resetSelection(){hourIndex=0;periodIndex=0;runway=null;tokens={metar:null,taf:null};}
function setAirport(id){selected=id;resetSelection();render();$('#runway-chips').scrollLeft=0;}
function chooseAirport(id){
 if(id===selected||!known(id))return;
 const direction=strip().includes(id)&&strip().indexOf(id)<strip().indexOf(selected)?-1:1;
 slide($$('.view:not([hidden]) .slide'),direction,()=>setAirport(id));
}
function swipe(direction,test){const ids=strip(),next=ids[ids.indexOf(selected)+direction];if(next&&!test)setAirport(next);return !!next;}
const scrolls={sky:0,forecast:0,flight:0,reports:0,settings:0};
function show(next){
 if(!(next in scrolls))return;
 if(next===view){scrollTo({top:0,behavior:root.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}
 scrolls[view]=scrollY;view=next;document.body.dataset.view=next;
 for(const v of $$('.view')){v.hidden=v.id!==`view-${next}`;v.classList.toggle('entering',!v.hidden);}
 setTimeout(()=>$(`#view-${next}`).classList.remove('entering'),500);
 const buttons=$$('[data-tab]');
 for(const b of buttons)b.dataset.tab===next?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 $('.tabs-pill').style.setProperty('--index',buttons.findIndex(b=>b.dataset.tab===next));
 render();scrollTo(0,scrolls[next]);onScroll();
}
let ticking=false;
function onScroll(){
 ticking=false;const y=Math.max(0,scrollY),hero=$('#hero');
 const sheetTop=$(`#view-${view} .sheet`).getBoundingClientRect().top;
 $('#topbar').classList.toggle('scrolled',sheetTop<$('#topbar').offsetHeight+6);
 $('#sky').classList.toggle('idle',document.hidden||sheetTop<90);
 if(view==='sky'){const t=Math.min(1,y/(hero.offsetHeight*.7));for(const child of hero.children)child.style.opacity=t?String(1-t):'';}
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});

let toastTimer;
function toast(message,action){
 clearTimeout(toastTimer);const el=$('#toast'),button=el.querySelector('button');
 text(el.querySelector('span'),message);button.hidden=!action;button.textContent=action?.label||'';button.onclick=()=>{el.classList.remove('show');action?.run();};
 el.classList.add('show');if(!action)toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
async function copyReport(p){const raw=p==='metar'?metarNow()?.rawOb:tafNow()?.rawTAF;try{await navigator.clipboard.writeText(raw||'');toast(`${p.toUpperCase()} copied`);}catch{toast('Copy unavailable. Select the report text instead.');}}
async function shareReport(p){const raw=p==='metar'?metarNow()?.rawOb:tafNow()?.rawTAF;try{await navigator.share({text:raw});}catch(error){if(error?.name!=='AbortError')toast('Sharing is unavailable');}}

document.addEventListener('click',event=>{
 const hit=name=>event.target.closest(`[data-${name}]`)?.dataset[name];
 let v;
 if(v=hit('pin'))togglePin(v);
 else if(v=hit('pick')){$('#airports-sheet').close();chooseAirport(v);if(view==='settings')show('sky');}
 else if(v=hit('airport'))chooseAirport(v);
 else if(v=hit('tab'))show(v);
 else if(v=hit('go'))show(v);
 else if(v=hit('open')){for(const d of $$('dialog[open]'))d.close();if(v==='minimums-sheet')openMinimums();else if(v==='airports-sheet')openAirports();else openSheet($(`#${v}`));}
 else if(v=hit('runway')){const left=$('#runway-chips').scrollLeft;runway={id:v,airport:selected};render();$('#runway-chips').scrollLeft=left;$(`[data-runway="${v}"]`)?.focus({preventScroll:true});}
 else if(v=hit('token')){const p=event.target.closest('[data-token]').dataset.product,i=Number(v);tokens[p]=tokens[p]===i?null:i;render();$(`#${p}-report [data-token="${i}"]`)?.focus({preventScroll:true});}
 else if(v=hit('format')){format=v;storage.set('fd-format',v);render();}
 else if(v=hit('copy'))copyReport(v);
 else if(v=hit('share'))shareReport(v);
 else if(v=hit('check')){const t=ticks();if(v in t)delete t[v];else{t[v]=Date.now();navigator.vibrate?.(8);}storage.set('fd-checks',t);renderChecklist();}
 else if(v=hit('hour')){hourIndex=Number(v);render();$(`[data-hour="${v}"]`)?.focus({preventScroll:true});}
 else if(v=hit('period')){periodIndex=Number(v);render();$(`[data-period="${v}"]`)?.focus({preventScroll:true});}
});
$('#refresh').addEventListener('click',refresh);
$('#hourly-tab').addEventListener('click',()=>{forecastMode='hourly';render();});
$('#aviation-tab').addEventListener('click',()=>{forecastMode='aviation';render();});
$('#checklist-reset').addEventListener('click',()=>{const undo=ticks();storage.set('fd-checks',{});renderChecklist();toast('Checklist cleared',{label:'Undo',run(){storage.set('fd-checks',undo);renderChecklist();}});toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),5000);});
$('#airports-open').addEventListener('click',openAirports);
$$('dialog').forEach(setupSheet);

$('#minimums-fields').innerHTML=LIMITS.map(l=>`<label class="row"><span>${l.kind==='max'?'Maximum':'Minimum'} ${l.label.toLowerCase()}${l.key==='crosswind'?'<small>On the runway most into wind</small>':''}</span><span class="field"><input type="text" inputmode="decimal" autocomplete="off" name="${l.key}" placeholder="Not set"><span class="unit">${l.unit}</span></span></label>`).join('');
function openMinimums(){for(const l of LIMITS){const input=$('#minimums-form').elements[l.key];input.value=limits[l.key]??'';input.setCustomValidity('');}openSheet($('#minimums-sheet'));}
$('#minimums-form').addEventListener('input',event=>event.target.setCustomValidity(''));
$('#minimums-form').addEventListener('submit',event=>{
 event.preventDefault();const next={},form=event.target;
 for(const l of LIMITS){
  const input=form.elements[l.key],value=input.value.trim().replace(',',l.key==='visibility'?'.':'');
  if(!value)continue;
  if(!/^\d+(\.\d+)?$/.test(value)||Number(value)>l.max){input.setCustomValidity(`Enter a number from 0 to ${l.max.toLocaleString('en-CA')}, or leave it blank.`);input.reportValidity();return;}
  next[l.key]=Number(value);
 }
 limits=cleanLimits(next);storage.set('fd-minimums',limits);$('#minimums-sheet').close();render();toast(Object.keys(limits).length?'Minimums saved':'Minimums cleared');
});
$('#auto-refresh').checked=auto;$('#auto-refresh').addEventListener('change',event=>{auto=event.target.checked;storage.set('fd-auto',auto);});
$('#launch-enabled').checked=storage.get('fd-launch',true);$('#launch-enabled').addEventListener('change',event=>storage.set('fd-launch',event.target.checked));
$('#motion-enabled').checked=motion;$('#motion-enabled').addEventListener('change',event=>{motion=event.target.checked;storage.set('fd-motion',motion);root.classList.toggle('still',!motion);});

document.addEventListener('visibilitychange',()=>{onScroll();if(!document.hidden){text($('#zulu-clock'),zulu(Date.now()));text($('#local-clock'),localTime.format(new Date()));render();if(Date.now()-lastAttempt>60000)refresh();}});
addEventListener('online',refresh);addEventListener('offline',render);addEventListener('resize',onScroll);
setInterval(()=>{if(document.hidden)return;render();if(auto&&Date.now()-lastAttempt>=300000)refresh();},30000);

$$('.segmented').forEach(s=>s.insertAdjacentHTML('afterbegin','<span class="thumb"></span>'));
deckGestures({deck:$('#deck'),pull:$('#pull'),canSwipe:()=>view!=='settings',onSwipe:swipe,onRefresh:refresh});
clock();render();
show(new URLSearchParams(location.search).get('view')||'sky');
playLaunch();refresh();

// The shell is served from cache for an instant, offline-safe start; new versions wait for a tap.
const local=['localhost','127.0.0.1'].includes(location.hostname)&&!location.search.includes('sw');
if('serviceWorker' in navigator&&!local){
 let reloading=false;const hadController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloading){reloading=true;location.reload();}});
 navigator.serviceWorker.register('./sw.js').then(reg=>{
  const offer=worker=>toast('A new version is ready',{label:'Update',run:()=>worker.postMessage('activate')});
  if(reg.waiting&&hadController)offer(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w);});});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{});});
 }).catch(()=>{});
}
