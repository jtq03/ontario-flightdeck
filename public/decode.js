import {AIRPORTS} from './airports.js';
// Plain-language METAR / TAF token decoder, using Canadian reporting conventions.
// Anything it does not recognise is labelled as such rather than guessed at.
const DESCRIPTOR={MI:'shallow',BC:'patches of',PR:'partial',DR:'drifting',BL:'blowing',SH:'showers',TS:'thunderstorm',FZ:'freezing'};
const PHENOMENA={DZ:'drizzle',RA:'rain',SN:'snow',SG:'snow grains',IC:'ice crystals',PL:'ice pellets',GR:'hail',GS:'snow pellets',UP:'unknown precipitation',BR:'mist',FG:'fog',FU:'smoke',VA:'volcanic ash',DU:'dust',SA:'sand',HZ:'haze',PO:'dust whirls',SQ:'squalls',FC:'funnel cloud',SS:'sandstorm',DS:'dust storm'};
const COVER={FEW:'Few clouds (1 to 2 eighths)',SCT:'Scattered cloud (3 to 4 eighths)',BKN:'Broken cloud (5 to 7 eighths), a ceiling',OVC:'Overcast (8 eighths), a ceiling'};
const PLAIN={METAR:['Report type','Routine hourly observation'],SPECI:['Report type','Special observation, issued because conditions changed'],TAF:['Report type','Aerodrome forecast'],AMD:['Status','Amended'],COR:['Status','Corrected'],AUTO:['Status','Fully automated station, no human observer'],CLR:['Sky','No cloud detected below 25,000 ft by the automated station'],SKC:['Sky','Sky clear'],NSC:['Sky','No significant cloud'],NCD:['Sky','No cloud detected'],CAVOK:['Sky and visibility','Ceiling and visibility OK'],NSW:['Weather','No significant weather'],CNL:['Status','Cancelled'],NIL:['Status','No report available'],WS:['Wind shear','Low-level wind shear reported'],
 RMK:['Remarks','Everything after this is remarks'],TEMPO:['Change','Temporary fluctuations, expected to last under an hour each time'],BECMG:['Change','Gradual, lasting change during this window']};
const CLOUD={CI:'cirrus',CC:'cirrocumulus',CS:'cirrostratus',AC:'altocumulus',ACC:'altocumulus castellanus',AS:'altostratus',NS:'nimbostratus',SC:'stratocumulus',ST:'stratus',SF:'stratus fractus',CU:'cumulus',CF:'cumulus fractus',TCU:'towering cumulus',CB:'cumulonimbus',FG:'fog',BR:'mist',SN:'snow',RA:'rain',DZ:'drizzle',HZ:'haze',FU:'smoke'};
const upper=s=>s.charAt(0).toUpperCase()+s.slice(1);
const signed=t=>(t.startsWith('M')?'−':'')+Number(t.replace('M',''));
const feet=h=>(Number(h)*100).toLocaleString('en-CA')+' ft';
const dayHour=t=>`day ${Number(t.slice(0,2))} at ${t.slice(2,4)}:00Z`;
export function decodeWeather(code){
 const m=code.match(/^([-+]|VC)?((?:MI|BC|PR|DR|BL|SH|TS|FZ)*)((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)*)$/);
 if(!m||(!m[2]&&!m[3]))return null;
 const kinds=(m[3].match(/../g)||[]).map(p=>PHENOMENA[p]),desc=m[2].match(/../g)||[];
 let text=kinds.join(' and ');
 if(desc.includes('TS'))text='thunderstorm'+(text?` with ${text}`:'');
 else if(desc.includes('SH'))text=text?`${text} showers`:'showers';
 const lead=desc.filter(d=>!['TS','SH'].includes(d)).map(d=>DESCRIPTOR[d]).join(' ');
 if(lead)text=`${lead} ${text}`.trim();
 if(m[1]==='-')text='light '+text;if(m[1]==='+')text='heavy '+text;if(m[1]==='VC')text+=' in the vicinity';
 return upper(text);
}
function one(token,remark){
 let m;
 if(PLAIN[token])return PLAIN[token];
 if(remark){
  if(m=token.match(/^SLP(\d{3})$/)){const n=Number(m[1])/10;return ['Sea level pressure',`${(n<50?1000+n:900+n).toFixed(1)} hPa`];}
  if(/^(?:(?:ACC|TCU|CI|CC|CS|AC|AS|NS|SC|ST|SF|CU|CF|CB|FG|BR|SN|RA|DZ|HZ|FU)\d)+$/.test(token))
   return ['Sky cover by type',upper([...token.matchAll(/([A-Z]+)(\d)/g)].map(([,c,n])=>`${CLOUD[c]} ${n}/8`).join(', '))];
  return ['Remark','Not decoded here. Ask your instructor or check the AIM.'];
 }
 if(/^C[A-Z]{3}$/.test(token))return ['Airport',AIRPORTS.find(a=>a.id===token)?.name||'ICAO station identifier'];
 if(m=token.match(/^(\d{2})(\d{2})(\d{2})Z$/))return ['Time',`Issued day ${Number(m[1])} at ${m[2]}:${m[3]} UTC`];
 if(m=token.match(/^(\d{4})\/(\d{4})$/))return ['Valid period',`From ${dayHour(m[1])} to ${dayHour(m[2])}`];
 if(m=token.match(/^FM(\d{2})(\d{2})(\d{2})$/))return ['Change',`From day ${Number(m[1])} at ${m[2]}:${m[3]}Z, these conditions replace the previous ones`];
 if(m=token.match(/^PROB(\d{2})$/))return ['Change',`${m[1]}% probability of the conditions that follow`];
 if(m=token.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/)){
  if(m[1]==='000'&&Number(m[2])===0)return ['Wind','Calm'];
  return ['Wind',`${m[1]==='VRB'?'Variable direction':`From ${m[1]}° true`} at ${Number(m[2])} kt${m[3]?`, gusting ${Number(m[3])} kt`:''}`];
 }
 if(m=token.match(/^(\d{3})V(\d{3})$/))return ['Wind',`Direction varying between ${m[1]}° and ${m[2]}°`];
 if(m=token.match(/^WS(\d{3})\/(\d{3})(\d{2,3})KT$/))return ['Wind shear',`Low-level wind shear below ${feet(m[1])}: wind there ${m[2]}° at ${Number(m[3])} kt`];
 if(m=token.match(/^([PM])?((?:\d+ )?\d+(?:\/\d+)?)SM$/))return ['Visibility',`${m[1]==='P'?'More than ':m[1]==='M'?'Less than ':''}${m[2]} statute mile${m[2]==='1'||/^\d\/\d+$/.test(m[2])?'':'s'}`];
 if(m=token.match(/^R(\d{2}[LCR]?)\/([PM])?(\d{4})(?:V([PM])?(\d{4}))?FT(?:\/([UDN]))?$/))return ['Runway visual range',`Runway ${m[1]}: ${m[2]==='P'?'more than ':m[2]==='M'?'less than ':''}${Number(m[3]).toLocaleString('en-CA')}${m[5]?` to ${m[4]==='P'?'more than ':''}${Number(m[5]).toLocaleString('en-CA')}`:''} ft${m[6]?`, ${{U:'improving',D:'getting worse',N:'steady'}[m[6]]}`:''}`];
 if(m=token.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/))return ['Cloud',`${COVER[m[1]]}, base ${feet(m[2])} above ground${m[3]?`, ${CLOUD[m[3]]}`:''}`];
 if(m=token.match(/^VV(\d{3})$/))return ['Sky','Sky obscured, vertical visibility '+feet(m[1])];
 if(m=token.match(/^(M?\d{2})\/(M?\d{2})?$/))return ['Temperature',`${signed(m[1])}°C${m[2]?`, dew point ${signed(m[2])}°C`:', dew point missing'}`];
 if(m=token.match(/^A(\d{2})(\d{2})$/))return ['Altimeter',`${m[1]}.${m[2]} inches of mercury`];
 if(m=token.match(/^Q(\d{4})$/))return ['Altimeter',`${Number(m[1])} hPa`];
 if(/^RE[A-Z]{2,}/.test(token)&&decodeWeather(token.slice(2)))return ['Recent weather',decodeWeather(token.slice(2))];
 const weather=decodeWeather(token);
 if(weather)return ['Weather',weather];
 return ['Not recognised','This app does not decode this group. Check it with your instructor.'];
}
export function decodeReport(raw){
 let remark=false;
 // "1 1/2SM" is one visibility group that contains a space.
 return (String(raw??'').match(/\d+ \d+\/\d+SM|[^\s=]+/g)||[]).map(token=>{
  const [label,meaning]=one(token,remark);
  if(token==='RMK')remark=true;
  return {token,label,meaning,change:/^(FM\d{6}|TEMPO|BECMG|PROB\d{2}|RMK)$/.test(token)};
 });
}
