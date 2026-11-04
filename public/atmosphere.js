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
const DAY={bg:'#edf5fb',paper:'#fcfdff',ink:'#244357',muted:'#5a7080',line:'#d2e1eb',navy:'#245979',accent:'#2f759b',apricot:'#e4b352',mint:'#78a99c',soft:'#e2edf5',warm:'#fff3cf',cool:'#e5f1ec',lilac:'#e7edf6',skyTop:'#55a9dc',skyBottom:'#acd9f3',horizon:'#e9f0e6',cloudLight:'#ffffff',cloudDark:'#bacdda',hillFar:'#8ab0b2',hillMid:'#6a9d92',hillFront:'#4e8274',hillBase:'#345f54',runway:'#455a60',heroInk:'#163d56',heroMuted:'#305d76'};
const DAWN={bg:'#faeee6',paper:'#fff9f4',ink:'#5e414b',muted:'#84656e',line:'#ead4cd',navy:'#84505b',accent:'#aa6963',apricot:'#eeb385',mint:'#a0b3a3',soft:'#f0ddd8',warm:'#fbe5cd',cool:'#e8e9df',lilac:'#eee0e5',skyTop:'#e0acac',skyBottom:'#e3a2a0',horizon:'#ffd398',cloudLight:'#f6d9cf',cloudDark:'#b58f9a',hillFar:'#b4a4aa',hillMid:'#9c9d9b',hillFront:'#748c84',hillBase:'#4e6d69',runway:'#54636c',heroInk:'#263d50',heroMuted:'#3b5263'};
const DUSK={...DAWN,bg:'#f5e3e0',paper:'#fff4ee',ink:'#653e4b',muted:'#8b626c',line:'#e6c9c7',navy:'#864958',accent:'#b16468',soft:'#eddbdc',skyTop:'#cc91a1',skyBottom:'#d78c96',horizon:'#ffc687',cloudLight:'#f4c5ba',cloudDark:'#ac8297',hillFar:'#ab94a3',hillMid:'#93869c',hillFront:'#727b8c',hillBase:'#4a586f',runway:'#50546b'};
const NIGHT={bg:'#171629',paper:'#23213b',ink:'#eeeafa',muted:'#b6b2cd',line:'#3b3754',navy:'#65558f',accent:'#bba7e0',apricot:'#dba8bc',mint:'#a0c0ba',soft:'#2d2a48',warm:'#33293f',cool:'#293b40',lilac:'#322c4b',skyTop:'#241c45',skyBottom:'#554276',horizon:'#99819d',cloudLight:'#706687',cloudDark:'#403951',hillFar:'#54566e',hillMid:'#434f65',hillFront:'#334354',hillBase:'#222e40',runway:'#2d3548',heroInk:'#f5eefc',heroMuted:'#dfd5ed'};
const CLOUD_DAY={bg:'#edf1f3',paper:'#fafcfd',ink:'#344b58',muted:'#637b88',line:'#d3dfe5',navy:'#486b7e',accent:'#698b9c',apricot:'#c4b3a0',mint:'#94aeaa',soft:'#e0e9ee',warm:'#eee9e0',cool:'#e4eeeb',lilac:'#e4e9ef',skyTop:'#92a8b7',skyBottom:'#c3cfd7',horizon:'#d8dfde',cloudLight:'#e4eaee',cloudDark:'#a1b2c0',hillFar:'#9badb0',hillMid:'#809b96',hillFront:'#63857b',hillBase:'#46665f',runway:'#4c6065',heroInk:'#233f54',heroMuted:'#446273'};
const CLOUD_NIGHT={...NIGHT,bg:'#1b202b',paper:'#242c38',ink:'#e7edf5',muted:'#b0bdcc',line:'#3d4959',navy:'#4b627a',accent:'#afc0d5',soft:'#2c3746',warm:'#363541',cool:'#293c43',lilac:'#303c4d',skyTop:'#2a3447',skyBottom:'#48586d',horizon:'#758396',cloudLight:'#637389',cloudDark:'#3b495c',hillFar:'#43586a',hillMid:'#394f5f',hillFront:'#2c434d',hillBase:'#20343e',runway:'#293b49'};
const RAIN_DAY={...CLOUD_DAY,bg:'#e4eef1',paper:'#f5fafc',ink:'#2d4c59',muted:'#5d7987',navy:'#3d6b81',accent:'#688f9e',skyTop:'#6f8c9d',skyBottom:'#a2b5bf',horizon:'#c7d2d2',cloudLight:'#b9c8d1',cloudDark:'#7e96a6'};
const SNOW_DAY={...CLOUD_DAY,bg:'#eff4f9',paper:'#fbfdff',ink:'#35516a',muted:'#667e94',line:'#d8e4ee',navy:'#4c6c8b',accent:'#7898b8',soft:'#e6eef6',warm:'#f1eef5',cool:'#e7f1f2',lilac:'#e8ecf7',skyTop:'#8fa6bd',skyBottom:'#c3cfdd',horizon:'#e3e8ec',cloudLight:'#e4ebf3',cloudDark:'#acbdcf',hillFar:'#bacbda',hillMid:'#a9bdc9',hillFront:'#96b0b9',hillBase:'#6e919e',runway:'#526c7b'};
const ROLES={bg:'--bg',paper:'--paper',ink:'--ink',muted:'--muted',line:'--line',navy:'--navy',accent:'--accent',apricot:'--apricot',mint:'--mint',soft:'--surface-soft',warm:'--surface-warm',cool:'--surface-cool',lilac:'--surface-lilac',skyTop:'--scene-top',skyBottom:'--scene-bottom',horizon:'--scene-horizon',cloudLight:'--scene-cloud-light',cloudDark:'--scene-cloud-dark',hillFar:'--scene-hill-far',hillMid:'--scene-hill-mid',hillFront:'--scene-hill-front',hillBase:'--scene-hill-base',runway:'--scene-runway',heroInk:'--hero-ink',heroMuted:'--hero-muted'};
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
 let weatherTarget=isNight?CLOUD_NIGHT:CLOUD_DAY,weight=cloud>.65?((cloud-.65)/.35)*.78:cloud*.12;
 if(rain||kind==='storm'){weatherTarget=isNight?CLOUD_NIGHT:RAIN_DAY;weight=kind==='storm'?.95:.88;}
 if(snow){weatherTarget=isNight?{...CLOUD_NIGHT,bg:'#1b2336',paper:'#26324a',accent:'#b2cce7',hillFar:'#758da5',hillMid:'#607c93',hillFront:'#526c85',hillBase:'#3f566c'}:SNOW_DAY;weight=.93;}
 if(kind==='mist'){weatherTarget=isNight?CLOUD_NIGHT:CLOUD_DAY;weight=.91;}
 if(kind==='unknown')weight=Math.max(weight,.55);
 palette=blend(palette,weatherTarget,weight);
 palette.ink=readable(palette.ink,[palette.paper],7);
 palette.muted=readable(palette.muted,[palette.paper]);
 palette.heroInk=readable(palette.heroInk,[palette.skyTop,mix(palette.skyTop,palette.skyBottom,.45)]);
 palette.heroMuted=readable(palette.heroMuted,[palette.skyTop,mix(palette.skyTop,palette.skyBottom,.45)]);
 const vars=Object.fromEntries(Object.entries(ROLES).map(([role,css])=>[css,palette[role]]));
 // All component colours derive from the same palette, including night surfaces.
 Object.assign(vars,{'--button-ink':'#ffffff','--surface-raised':mix(palette.paper,palette.bg,.3),'--badge-model-bg':palette.warm,'--badge-model-ink':mix(palette.ink,palette.apricot,.22),'--badge-taf-bg':palette.lilac,'--badge-taf-ink':mix(palette.ink,palette.accent,.25),'--chart-temp':isNight?'#f0bf9a':mix(palette.apricot,palette.ink,.2),'--chart-rain':isNight?'#a5cec8':mix(palette.mint,palette.ink,.25),'--alert-bg':isNight?'#3e3235':'#fbf0e3','--alert-ink':isNight?'#f3d3b3':'#805b31','--footer-ink':'#edf4f5','--compass-paper':mix(palette.skyBottom,palette.paper,.24),'--compass-ink':palette.heroInk,'--compass-needle':isNight?'#f3d1b5':mix(palette.apricot,palette.ink,.12)});
 const celestial=['unknown','mist','storm'].includes(kind)?0:cloud>=.8?0:Math.pow(1-cloud,2);
 return {...solar,kind,cloud,rain,snow,fog:kind==='mist',overcast:cloud>=.8,vars,
  sunOpacity:isNight?0:celestial,moonOpacity:isNight?celestial:0,starsOpacity:isNight?celestial:0,
  sunX:400+140*solar.progress,sunY:solar.altitude<0?355-solar.altitude*8:355-Math.sin(Math.PI*solar.progress)*215,
  phaseLabel:{day:'Daylight',dawn:'Morning light',dusk:'Evening light',night:'Night sky'}[solar.phase]};
}
export function applyAtmosphere(root,hero,state){
 root.dataset.phase=state.phase;root.dataset.weather=state.kind;
 for(const [key,value] of Object.entries(state.vars))root.style.setProperty(key,value);
 hero.dataset.phase=state.phase;hero.dataset.weather=state.kind;
 const controls={'--cloud-opacity':state.cloud,'--canopy-opacity':state.overcast?.98:0,'--sun-opacity':state.sunOpacity,'--moon-opacity':state.moonOpacity,'--stars-opacity':state.starsOpacity,'--rain-opacity':state.rain?.7:0,'--snow-opacity':state.snow?.95:0,'--snow-cover-opacity':state.snow?.87:0,'--fog-opacity':state.fog?.82:0,'--runway-light-opacity':state.phase==='night'?.85:state.phase==='day'?.12:.55};
 for(const [key,value] of Object.entries(controls))hero.style.setProperty(key,String(value));
 const sun=hero.querySelector('#scene-sun'),glow=hero.querySelector('#scene-sun-glow');
 for(const node of [sun,glow])if(node){node.setAttribute('cx',String(state.sunX));node.setAttribute('cy',String(state.sunY));}
 const meta=root.ownerDocument?.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',state.vars['--bg']);
}
