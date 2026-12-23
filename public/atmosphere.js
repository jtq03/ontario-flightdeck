import SunCalc from './vendor/suncalc.js';
import {number} from './weather.js';
import {weatherKind} from './visuals.js';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
export function mix(a,b,t){
 const rgb=h=>h.replace('#','').match(/../g).map(x=>parseInt(x,16));
 const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*clamp(t)).toString(16).padStart(2,'0')).join('');
}
function luminance(hex){const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function readable(colour,backgrounds,minimum=4.6){
 const score=c=>Math.min(...backgrounds.map(b=>contrast(c,b)));
 if(score(colour)>=minimum)return colour;
 const anchors=['#000000','#ffffff'].sort((a,b)=>score(b)-score(a)),anchor=anchors[0];
 for(let i=1;i<=24;i++){const candidate=mix(colour,anchor,i/24);if(score(candidate)>=minimum)return candidate;}
 return anchor;
}
// Ink sets. Sky, land and interface share one limited palette per time of day, like a poster print run.
const DAY={bg:'#e4efec',paper:'#fbfdf8',ink:'#14343d',muted:'#4a646b',line:'#cfdfdb',navy:'#11566b',accent:'#b13f26',apricot:'#eca72c',mint:'#5fa08a',soft:'#dbe9e5',warm:'#fbe9bf',cool:'#d8ebe0',lilac:'#dde7ee',skyTop:'#3c9db5',skyBottom:'#8fcdc9',horizon:'#f8e6b0',cloudLight:'#fffaeb',cloudDark:'#a9d3d2',hillFar:'#6ba39b',hillMid:'#3f8273',hillFront:'#2b6a5c',hillBase:'#184a45',runway:'#2c434b',crop:'#e6b340',water:'#2a86a1',lmLight:'#f6e6c2',lmDark:'#1f5560',pop:'#d2492a',sun:'#f2a62b',heroInk:'#0d3140',heroMuted:'#174352'};
const DAWN={bg:'#f8ece2',paper:'#fffaf3',ink:'#46283a',muted:'#75545f',line:'#ecd6c9',navy:'#8c3f52',accent:'#a93d2b',apricot:'#f0a04b',mint:'#7aa897',soft:'#f4e0d3',warm:'#fde6bf',cool:'#e3ebdf',lilac:'#f0dde1',skyTop:'#e79a8c',skyBottom:'#f3b993',horizon:'#ffe4a3',cloudLight:'#fff0d9',cloudDark:'#d9828a',hillFar:'#a8788a',hillMid:'#6e6f86',hillFront:'#4c6374',hillBase:'#2f4656',runway:'#3a3f56',crop:'#eeb062',water:'#c9798a',lmLight:'#ffe0b5',lmDark:'#5d3a55',pop:'#c93f35',sun:'#f28b4b',heroInk:'#3a1f33',heroMuted:'#522f45'};
const DUSK={bg:'#f6e4da',paper:'#fff7ef',ink:'#47233a',muted:'#754c5f',line:'#ebcfc6',navy:'#87344f',accent:'#a4362d',apricot:'#f0903f',mint:'#7b9f95',soft:'#f2d9cf',warm:'#fde0b6',cool:'#e5e6dc',lilac:'#eed7df',skyTop:'#7c3a66',skyBottom:'#d95f50',horizon:'#ffc65c',cloudLight:'#ffb98a',cloudDark:'#a1406a',hillFar:'#7d3f68',hillMid:'#573560',hillFront:'#3f2d55',hillBase:'#2a2245',runway:'#2f2947',crop:'#d9703f',water:'#a9465f',lmLight:'#ffb067',lmDark:'#3c2350',pop:'#ff6a3d',sun:'#ffb13d',heroInk:'#fff0dc',heroMuted:'#ffe3cc'};
const NIGHT={bg:'#101b2d',paper:'#1a2740',ink:'#f1ecdc',muted:'#b3bed0',line:'#2e3d59',navy:'#3f5f8f',accent:'#f2b56b',apricot:'#f0b35c',mint:'#8cc3b5',soft:'#24334f',warm:'#3a3342',cool:'#223c48',lilac:'#2b3556',skyTop:'#121f42',skyBottom:'#23406b',horizon:'#4f7891',cloudLight:'#5a7396',cloudDark:'#2c4268',hillFar:'#2a4763',hillMid:'#1d3852',hillFront:'#162d45',hillBase:'#0e2035',runway:'#1c2a40',crop:'#2f5766',water:'#2d5a7c',lmLight:'#4d6e90',lmDark:'#0d1b30',pop:'#c55a44',sun:'#f2a62b',heroInk:'#fff4dc',heroMuted:'#e6e2d4'};
const CLOUD_DAY={bg:'#e8eeec',paper:'#fbfcf9',ink:'#263d44',muted:'#51676d',line:'#d3dedc',navy:'#2f5e6c',accent:'#a0432a',apricot:'#d9a24a',mint:'#7ba598',soft:'#dfe8e6',warm:'#f5e8cb',cool:'#deebe4',lilac:'#e2e8ec',skyTop:'#8fb0b3',skyBottom:'#b9cfca',horizon:'#ece4cb',cloudLight:'#f4f1e4',cloudDark:'#a3babc',hillFar:'#86a5a1',hillMid:'#5c8579',hillFront:'#426c61',hillBase:'#294e49',runway:'#3b4e54',crop:'#c9a95a',water:'#6d9aa3',lmLight:'#ebe2c9',lmDark:'#3a5a60',pop:'#bf4f35',sun:'#e8b25a',heroInk:'#12343d',heroMuted:'#214953'};
const CLOUD_NIGHT={...NIGHT,bg:'#161f2b',paper:'#202c3b',ink:'#eae9df',muted:'#b5bfcb',line:'#364555',navy:'#46627f',soft:'#2a3848',skyTop:'#1d2b40',skyBottom:'#34495f',horizon:'#5c7583',cloudLight:'#5e7387',cloudDark:'#33475c',hillFar:'#334b5e',hillMid:'#263f50',hillFront:'#1d3342',hillBase:'#132634',water:'#385a70'};
const RAIN_DAY={...CLOUD_DAY,bg:'#e0eaeb',paper:'#f8fbfa',ink:'#1f3d49',muted:'#4b646e',navy:'#2a5d72',soft:'#d6e3e4',skyTop:'#5f8b9a',skyBottom:'#8fb0b6',horizon:'#cfd6c6',cloudLight:'#d5e0dc',cloudDark:'#6e96a3',hillFar:'#6b929a',hillMid:'#467280',hillFront:'#315c66',hillBase:'#1f444d',crop:'#a99a59',water:'#4a7f90',lmLight:'#dcdcc8'};
const SNOW_DAY={...CLOUD_DAY,bg:'#e9f0f3',paper:'#fbfdfd',ink:'#21404e',muted:'#50696f',navy:'#2d607a',soft:'#dde9ee',skyTop:'#92b7c9',skyBottom:'#bfd5de',horizon:'#f3e9d4',cloudLight:'#f5f3ea',cloudDark:'#a9c4d0',hillFar:'#a4c0ca',hillMid:'#6f97a2',hillFront:'#4c7783',hillBase:'#2f5966',water:'#7fa9b8',crop:'#cfdadb'};
const ROLES={bg:'--bg',paper:'--paper',ink:'--ink',muted:'--muted',line:'--line',navy:'--navy',accent:'--accent',apricot:'--apricot',mint:'--mint',soft:'--surface-soft',warm:'--surface-warm',cool:'--surface-cool',lilac:'--surface-lilac',skyTop:'--scene-top',skyBottom:'--scene-bottom',horizon:'--scene-horizon',cloudLight:'--scene-cloud-light',cloudDark:'--scene-cloud-dark',hillFar:'--scene-hill-far',hillMid:'--scene-hill-mid',hillFront:'--scene-hill-front',hillBase:'--scene-hill-base',runway:'--scene-runway',crop:'--scene-crop',water:'--scene-water',lmLight:'--lm-light',lmDark:'--lm-dark',pop:'--pop',sun:'--scene-sun',heroInk:'--hero-ink',heroMuted:'--hero-muted'};
const SURFACES=['bg','paper','ink','muted','line','navy','accent','apricot','mint','soft','warm','cool','lilac'];
const blend=(a,b,t)=>Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],t)]));
export function solarState(airport,now=Date.now()){
 const lat=number(airport?.lat)?airport.lat:43.462,lon=number(airport?.lon)?airport.lon:-80.386;
 const date=new Date(now),position=SunCalc.getPosition(date,lat,lon),later=SunCalc.getPosition(new Date(now+600000),lat,lon);
 const altitude=position.altitude*180/Math.PI,rising=later.altitude>position.altitude;
 const phase=altitude < -6?'night':altitude<8?(rising?'dawn':'dusk'):'day';
 const times=SunCalc.getTimes(date,lat,lon);
 const sunrise=times.sunrise.getTime(),sunset=times.sunset.getTime();
 const progress=clamp((now-sunrise)/(sunset-sunrise));
 return {altitude,rising,phase,sunrise,sunset,progress};
}
export function getAtmosphere(report,airport,now=Date.now()){
 const solar=solarState(airport,now),kind=weatherKind(report);
 const coverages={CLR:0,SKC:0,NSC:0,NCD:0,CAVOK:0,FEW:.2,SCT:.46,BKN:.8,OVC:1,VV:1};
 const covers=[report?.cover,...(report?.clouds||[]).map(c=>c.cover)].filter(c=>c in coverages);
 let cloud=covers.length?Math.max(...covers.map(c=>coverages[c])):kind==='unknown'?.6:.4;
 const wx=report?.wxString||'';
 const snow=/SN|SG|PL|IC/.test(wx)||kind==='snow';
 const rain=/RA|DZ/.test(wx)||kind==='rain';
 if(snow||rain||kind==='storm')cloud=Math.max(cloud,.86);
 if(kind==='mist')cloud=Math.max(cloud,.7);
 const isNight=solar.phase==='night',twilight=solar.rising?DAWN:DUSK;
 let palette=solar.altitude>=12?DAY:solar.altitude>=4?blend(twilight,DAY,(solar.altitude-4)/8):solar.altitude>=-6?twilight:solar.altitude>-12?blend(NIGHT,twilight,(solar.altitude+12)/6):NIGHT;
 // The sky blends through twilight, but surfaces switch from light to dark in one step:
 // halfway between them is a grey on which nothing is readable.
 if(isNight)for(const role of SURFACES)palette={...palette,[role]:NIGHT[role]};
 let weatherTarget=isNight?CLOUD_NIGHT:CLOUD_DAY,weight=cloud>.65?((cloud-.65)/.35)*.78:cloud*.12;
 if(rain||kind==='storm'){weatherTarget=isNight?CLOUD_NIGHT:RAIN_DAY;weight=kind==='storm'?.95:.88;}
 if(snow){weatherTarget=isNight?CLOUD_NIGHT:SNOW_DAY;weight=.93;}
 if(kind==='mist'){weatherTarget=isNight?CLOUD_NIGHT:CLOUD_DAY;weight=.91;}
 if(kind==='unknown')weight=Math.max(weight,.55);
 palette=blend(palette,weatherTarget,weight);
 palette.ink=readable(palette.ink,[palette.paper],7);
 palette.muted=readable(palette.muted,[palette.paper,palette.soft,palette.bg]);
 palette.accent=readable(palette.accent,[palette.paper,palette.bg]);
 // Hero text stays cream or deep ink; the sky inks shift a little instead when neither would be readable.
 const canopy=cloud>=.95||rain||snow||kind==='storm';
 const ground=p=>canopy?[p.cloudDark,mix(p.cloudLight,p.cloudDark,.45)]:[p.skyTop,mix(p.skyTop,p.skyBottom,.66)];
 const worst=(ink,p)=>Math.min(...ground(p).map(b=>contrast(ink,b)));
 const cream=NIGHT.heroInk,deep=DAY.heroInk,light=worst(cream,palette)>worst(deep,palette);
 const ink=light?cream:deep,inks=canopy?['cloudLight','cloudDark']:['skyTop','skyBottom'],start=palette;
 for(let i=1;i<=20&&worst(ink,palette)<4.6;i++){palette={...palette};for(const role of inks)palette[role]=mix(start[role],light?'#1c1230':'#fff6e0',i*.03);}
 palette.heroInk=palette.heroMuted=ink;
 const vars=Object.fromEntries(Object.entries(ROLES).map(([role,css])=>[css,palette[role]]));
 // All component colours derive from the same palette, including night surfaces.
 Object.assign(vars,{'--button-ink':'#ffffff','--surface-raised':mix(palette.paper,palette.bg,.3),'--badge-model-bg':palette.warm,'--badge-model-ink':mix(palette.ink,palette.apricot,.22),'--badge-taf-bg':palette.lilac,'--badge-taf-ink':mix(palette.ink,palette.accent,.25),'--chart-temp':isNight?'#f0bf9a':mix(palette.apricot,palette.ink,.2),'--chart-rain':isNight?'#a5cec8':mix(palette.mint,palette.ink,.25),'--alert-bg':isNight?'#3e3235':'#fbf0e3','--alert-ink':isNight?'#f3d3b3':'#805b31','--plane-shade':mix(palette.skyTop,palette.hillBase,.55)});
 const celestial=['unknown','mist','storm'].includes(kind)?0:cloud>=.8?0:Math.pow(1-cloud,2);
 return {...solar,kind,cloud,rain,snow,fog:kind==='mist',overcast:cloud>=.8,vars,
  sunOpacity:isNight?0:celestial,moonOpacity:isNight?celestial:0,starsOpacity:isNight?celestial:0,
  // Kept in the art zone right of centre, below the temperature; height still follows the real sun.
  sunX:585+90*solar.progress,sunY:solar.altitude<0?690-solar.altitude*9:690-Math.sin(Math.PI*solar.progress)*175,
  phaseLabel:{day:'Daylight',dawn:'Morning light',dusk:'Evening light',night:'Night sky'}[solar.phase]};
}
export function applyAtmosphere(root,hero,state){
 root.dataset.phase=state.phase;root.dataset.weather=state.kind;
 for(const [key,value] of Object.entries(state.vars))root.style.setProperty(key,value);
 hero.dataset.phase=state.phase;hero.dataset.weather=state.kind;
 const on=v=>v?1:0,wet=state.rain||state.snow||state.kind==='storm',canopy=state.cloud>=.95||wet;
 // Cloud groups switch on with reported coverage: few, scattered, broken, then a full canopy.
 const controls={'--c1':on(state.cloud>=.15&&!canopy),'--c2':on(state.cloud>=.4),'--c3':on(state.cloud>=.75&&!canopy),'--canopy-opacity':on(canopy),'--sun-opacity':state.sunOpacity?1:0,'--moon-opacity':state.moonOpacity?1:0,'--halo-opacity':state.sunOpacity||state.moonOpacity?Math.max(.45,state.sunOpacity,state.moonOpacity):0,'--stars-opacity':state.starsOpacity,'--rain-opacity':state.rain?.8:0,'--snow-opacity':on(state.snow),'--snow-cover-opacity':state.snow?(state.phase==='night'?.42:.94):0,'--fog-opacity':on(state.fog),'--window-opacity':state.phase==='day'?0:1,'--runway-light-opacity':state.phase==='night'?1:state.phase==='day'?.25:.8};
 for(const [key,value] of Object.entries(controls))hero.style.setProperty(key,String(value));
 for(const id of ['sun','moon','halo']){const night=state.phase==='night',at=id==='moon'||id==='halo'&&night?[650,500]:[state.sunX,state.sunY];hero.querySelector(`#scene-${id}`)?.setAttribute('transform',`translate(${at.map(n=>n.toFixed(1)).join(' ')})`);}
 const meta=root.ownerDocument?.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',state.vars['--scene-top']);
}
