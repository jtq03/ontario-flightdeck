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
// Four inks, shared with the app icon: sky blue #599bb3, navy #1b3544, cream #fdf6e4 and one yellow accent #e6aa4a.
// Every palette below is a tint or shade of those; pop (brick) appears only on landmarks.
const DAY={glow:'#fff0c4',bg:'#e3eef1',paper:'#fffdf7',ink:'#1b3544',muted:'#4a616e',line:'#d1dee3',navy:'#214e62',accent:'#235e78',apricot:'#e6aa4a',mint:'#76aec0',soft:'#dee9ee',warm:'#fdeac0',cool:'#d7e9ee',lilac:'#e0e9ef',skyTop:'#599bb3',skyBottom:'#90c4cc',horizon:'#fff0c4',cloudLight:'#fdf6e4',cloudDark:'#a9ced6',hillFar:'#7fb2bf',hillMid:'#437d93',hillFront:'#295c73',hillBase:'#173a4c',runway:'#1b3544',crop:'#c8b484',water:'#357e99',lmLight:'#fff0d0',lmDark:'#214e62',pop:'#d2492a',sun:'#e6aa4a',heroInk:'#1b3544',heroMuted:'#1b3544'};
const DAWN={glow:'#fff1cf',bg:'#f3eee0',paper:'#fffcf3',ink:'#1b3644',muted:'#52666c',line:'#e2dcc9',navy:'#285366',accent:'#265d75',apricot:'#e6aa4a',mint:'#83b3c0',soft:'#ebe7d7',warm:'#fde7b8',cool:'#ddeae9',lilac:'#e6e9e6',skyTop:'#83b5c0',skyBottom:'#cfe0c9',horizon:'#f6d997',cloudLight:'#fdf6e4',cloudDark:'#e9c582',hillFar:'#93b7bc',hillMid:'#558597',hillFront:'#336276',hillBase:'#1d4052',runway:'#1e3c4d',crop:'#d6bf8e',water:'#70a7b5',lmLight:'#ffeec5',lmDark:'#2a5366',pop:'#d2553a',sun:'#e6aa4a',heroInk:'#1b3544',heroMuted:'#1b3544'};
const DUSK={glow:'#8cbcc5',bg:'#f1e8d3',paper:'#fffaee',ink:'#18313f',muted:'#526269',line:'#e0d5bd',navy:'#1e4658',accent:'#235971',apricot:'#e6aa4a',mint:'#71a2b2',soft:'#e9e1cd',warm:'#fce0a6',cool:'#dae5e4',lilac:'#e3e4de',skyTop:'#25546a',skyBottom:'#478295',horizon:'#e8b45a',cloudLight:'#f6d695',cloudDark:'#427589',hillFar:'#3e7184',hillMid:'#285367',hillFront:'#1d4154',hillBase:'#132d3c',runway:'#132a37',crop:'#a98f5f',water:'#bf9856',lmLight:'#ffdc9a',lmDark:'#173848',pop:'#c94f30',sun:'#f1bb58',heroInk:'#fdf6e4',heroMuted:'#fdf6e4'};
const NIGHT={glow:'#3b7085',bg:'#0e202a',paper:'#162e3b',ink:'#fdf6e4',muted:'#acbec6',line:'#284250',navy:'#2b5e72',accent:'#e7b156',apricot:'#e6aa4a',mint:'#76aec0',soft:'#1f3c4c',warm:'#3a392d',cool:'#1f4150',lilac:'#233e4e',skyTop:'#122a37',skyBottom:'#21485b',horizon:'#3b7085',cloudLight:'#4d7789',cloudDark:'#244a5d',hillFar:'#254c5e',hillMid:'#1c3d4d',hillFront:'#153040',hillBase:'#0d212d',runway:'#0f222d',crop:'#3d5557',water:'#2c5c72',lmLight:'#598393',lmDark:'#0d222e',pop:'#a84a34',sun:'#e6aa4a',heroInk:'#fdf6e4',heroMuted:'#fdf6e4'};
const CLOUD_DAY={...DAY,bg:'#e5ebed',paper:'#fdfcf8',muted:'#4b636d',line:'#d2dce0',navy:'#2d5165',accent:'#2d5d72',soft:'#dee7ea',warm:'#f6e8c8',skyTop:'#87a9b7',skyBottom:'#b5ccd1',horizon:'#f1e8cf',cloudLight:'#f7f1e2',cloudDark:'#a0b9c2',hillFar:'#91adb7',hillMid:'#5c808e',hillFront:'#3d6374',hillBase:'#234453',runway:'#283f4b',crop:'#bdb08c',water:'#6791a1',lmLight:'#f3e8cf',lmDark:'#345565',pop:'#c0523a',sun:'#deae5b'};
const CLOUD_NIGHT={...NIGHT,bg:'#12222b',paper:'#1c313c',line:'#2e444e',soft:'#27414c',skyTop:'#1d3440',skyBottom:'#334f5d',horizon:'#567785',cloudLight:'#587482',cloudDark:'#2e4854',hillFar:'#2f4d5c',hillMid:'#243e4b',hillFront:'#1c323f',hillBase:'#13252e',water:'#365766'};
const RAIN_DAY={...CLOUD_DAY,bg:'#dde7eb',paper:'#fafbf9',muted:'#495d68',navy:'#295165',soft:'#d5e0e5',skyTop:'#5d8597',skyBottom:'#8aabb7',horizon:'#d5dccd',cloudLight:'#d9e3e2',cloudDark:'#6d92a2',hillFar:'#6c909f',hillMid:'#456d7f',hillFront:'#2f5568',hillBase:'#1b3a4a',crop:'#9da088',water:'#49788c',lmLight:'#e6dfca'};
const SNOW_DAY={...CLOUD_DAY,bg:'#e9eff2',paper:'#fdfefc',muted:'#4b646f',navy:'#2f5b73',soft:'#dde7ec',skyTop:'#91b3c3',skyBottom:'#c0d4dc',horizon:'#fbedd0',cloudLight:'#fbf6ea',cloudDark:'#a7c1cd',hillFar:'#a5bfca',hillMid:'#6c93a3',hillFront:'#486f80',hillBase:'#2c5061',water:'#7da6b7',crop:'#d5cfb9'};
const ROLES={bg:'--bg',paper:'--paper',ink:'--ink',muted:'--muted',line:'--line',navy:'--navy',accent:'--accent',apricot:'--apricot',mint:'--mint',soft:'--surface-soft',warm:'--surface-warm',cool:'--surface-cool',lilac:'--surface-lilac',skyTop:'--scene-top',skyBottom:'--scene-bottom',horizon:'--scene-horizon',glow:'--scene-glow',cloudLight:'--scene-cloud-light',cloudDark:'--scene-cloud-dark',hillFar:'--scene-hill-far',hillMid:'--scene-hill-mid',hillFront:'--scene-hill-front',hillBase:'--scene-hill-base',runway:'--scene-runway',crop:'--scene-crop',water:'--scene-water',lmLight:'--lm-light',lmDark:'--lm-dark',pop:'--pop',sun:'--scene-sun',heroInk:'--hero-ink',heroMuted:'--hero-muted'};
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
 for(let i=1;i<=20&&worst(ink,palette)<4.6;i++){palette={...palette};for(const role of inks)palette[role]=mix(start[role],light?'#0b222d':'#fdf6e4',i*.03);}
 palette.heroInk=palette.heroMuted=ink;
 const vars=Object.fromEntries(Object.entries(ROLES).map(([role,css])=>[css,palette[role]]));
 // All component colours derive from the same palette, including night surfaces.
 Object.assign(vars,{'--button-ink':'#fdf6e4','--surface-raised':mix(palette.paper,palette.bg,.3),'--badge-model-bg':palette.warm,'--badge-model-ink':mix(palette.ink,palette.apricot,.22),'--badge-taf-bg':palette.lilac,'--badge-taf-ink':mix(palette.ink,palette.accent,.25),'--chart-temp':isNight?'#f5b548':mix(palette.apricot,palette.ink,.12),'--chart-rain':isNight?'#8fd0de':mix(palette.mint,palette.ink,.4),'--alert-bg':isNight?'#3b3a2c':'#fdeac0','--alert-ink':isNight?'#ffd98c':'#5c4108','--plane-shade':mix(palette.skyTop,palette.hillBase,.55)});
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
