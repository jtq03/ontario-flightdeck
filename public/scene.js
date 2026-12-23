// Original artwork in the manner of mid-century travel posters: flat ink layers, hard edges, one light source
// from the right, no gradients. Each airport has its own regional landmark. It is an illustration, not a map,
// and the runway does not show the airport's real layout.
const L='var(--lm-light)',D='var(--lm-dark)',P='var(--pop)',B='var(--scene-hill-base)';
const poly=(points,fill)=>`<path d="M${points}Z" fill="${fill}"/>`;
const rect=(x,y,w,h,fill)=>`<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${fill}"/>`;
const block=(x,y,w,fill=L)=>rect(x,y,w,692-y,fill)+rect(x,y,w*.42,692-y,D);
const windows=(...boxes)=>`<g class="scene-windows">${boxes.map(([x,y,w=4,h=5])=>`<path d="M${x} ${y}h${w}v${h}h${-w}Z"/>`).join('')}</g>`;
const line=(d,w=2.4,stroke=D)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const tree=(x,y,r)=>`<path d="M${x-1.5} ${y-r}h3v${r+2}h-3Z" fill="${B}"/><circle cx="${x}" cy="${y-r*1.5}" r="${r}" fill="var(--scene-hill-mid)"/><path d="M${x} ${y-r*2.5}a${r} ${r} 0 0 0 0 ${r*2}Z" fill="${B}"/>`;
const pine=(x,y,h)=>[0,1,2,3].map(i=>{const top=y-h+i*h*.2,w=h*(.1+i*.055);return poly(`${x} ${top} ${x+w} ${top+h*.27}H${x}`,'var(--scene-hill-mid)')+poly(`${x} ${top}V${top+h*.27}H${x-w}`,B);}).join('')+rect(x-1.5,y-h*.16,3,h*.18,B);
const shore='<path d="M-400 652h1800v44H-400Z" fill="var(--scene-water)"/><path d="M590 664h64m22 9h88m-330-5h70m-190 9h96m62 6h60m140-1h52" stroke="var(--lm-light)" stroke-width="2.6" fill="none" opacity=".75"/>';
const boat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${poly('1-34 1-5 22-5',L)}${poly('-2-28-2-5-14-5',P)}${poly('-17-2H25L19 5H-11',D)}</g>`;
const tower=(x,s)=>`<g transform="translate(${x} 692) scale(${s})">${poly('-6 0-2-150H2L6 0',L)}${poly('-6 0-2-150H0V0',D)}<path d="M-13-122h26l-4 11H-9Z" fill="${P}"/><path d="M-13-122h26v-5h-26Z" fill="${L}"/>${rect(-4,-158,8,8,L)}${poly('-1.6-158 0-196 1.6-158',D)}</g>`;
export const LANDMARKS={
 barn:()=>tree(556,694,13)
  +rect(716,602,24,92,L)+rect(716,602,10,92,D)+`<path d="M716 602a12 12 0 0 1 24 0Z" fill="${P}"/>`+rect(716,622,24,3,D)+rect(716,646,24,3,D)
  +poly('616 600 678 600 698 612 710 636H648L636 612',L)+poly('648 636h62v58h-62',D)
  +poly('584 694V636L596 612 616 600 636 612 648 636V694',P)+line('M604 694v-34h24v34m-24 0 24-34m-24 0 24 34',2.6,L)+rect(610,622,12,14,L)
  +windows([662,654,8,10],[680,654,8,10],[612,624,8,10]),
 bowstring:()=>[[548,17],[580,22],[620,25],[664,20],[700,25],[742,21],[778,16]].map(([x,r])=>tree(x,684,r)).join('')
  +'<path d="M480 682h420v14H480Z" fill="var(--scene-water)"/>'+rect(556,664,14,30,D)+rect(738,664,14,30,D)
  +line('M563 664Q654 582 745 664',7,P)+line('M590 645v18m21-32v32m21-39v39m21-41v41m21-39v39m21-32v32m21-18v18m-126 0 21-32m0 32 21-39m0 39 21-41m21 41-21-41m42 39-21-39m42 32-21-32',2.2,L)+rect(552,661,204,7,L)+rect(552,666,204,4,D),
 skyline:()=>[[556,664,24],[584,646,20],[606,656,24],[664,632,22],[690,648,20],[714,622,20],[738,652,28],[770,664,24]].map(b=>block(...b)).join('')
  +`<path d="M646 692a26 20 0 0 1 52 0Z" fill="${L}"/><path d="M646 692a26 20 0 0 1 26-20v20Z" fill="${D}"/>`+tower(642,.86)
  +windows([597,656],[597,668],[678,642],[678,654],[727,634],[727,648],[727,662],[757,664],[704,660]),
 harbour:()=>shore+`<g transform="translate(-140 -150) scale(1.22)">${[[598,646,20],[620,634,18],[676,640,20],[700,622,19],[722,645,24]].map(([x,y,w])=>rect(x,y,w,659-y,L)+rect(x,y,w*.42,659-y,D)).join('')}${windows([610,654],[631,644],[689,650],[712,632],[712,646],[737,654])}</g>`
  +`<g transform="translate(0 -38)">${tower(652,1.12)}</g>`+rect(560,652,250,5,'var(--scene-hill-mid)')+boat(584,680,.8)+boat(742,684,1),
 steel:()=>`<path d="M470 692V656l50-6 44-24h400v66Z" fill="var(--scene-hill-far)"/><path d="M564 626h400v12H574Z" fill="var(--scene-hill-mid)"/>`
  +[[598,570],[622,584],[646,560]].map(([x,y])=>rect(x,y,13,132,L)+rect(x,y,5,132,D)+rect(x,y+8,13,9,P)).join('')
  +`<g fill="var(--scene-cloud-light)"><path d="M602 562q4-15 20-13 8-13 26-7 18-4 20 8Z"/><path d="M652 552q3-14 19-13 9-14 28-7 21-3 23 9Z"/></g>`
  +poly('668 692V648l20-14v14l20-14v14l20-14v14l20-14v58',L)+poly('668 692V648l20-14v14h0v44',D)+poly('708 648l20-14v14',P)+rect(584,668,90,24,D)+windows([594,674,8,8],[610,674,8,8],[626,674,8,8],[642,674,8,8],[700,662,9,8],[724,662,9,8]),
 falls:()=>`<path d="M540 640q60-14 118-6t300-8v68H540Z" fill="var(--scene-hill-mid)"/><path d="M584 646q74-22 158 0v46H584Z" fill="${L}"/>`
  +'<g fill="var(--scene-water)"><path d="M596 646q5-3 10-4v50h-10Zm24-7 11-2v55h-11Zm28-3h9v56h-9Zm24 1 11 2v53h-11Zm26 4 9 3v48h-9Zm22 6 8 3v42h-8Z"/></g>'+`<path d="M560 694q4-16 22-14 8-14 28-8 14-14 34-4 22-12 38 2 22-8 32 6 22-4 28 8 20-2 24 10Z" fill="var(--scene-cloud-light)"/>`+pine(548,694,46)+pine(566,696,32)+pine(778,694,52)+pine(798,696,36),
 lighthouse:()=>shore+poly('560 696l40-22 60-8 70 8 70 22',B)+poly('634 668 641 588h22l7 80',L)+poly('634 668 641 588h9v80',D)+poly('637 640l2-18h27l1.5 18',P)+rect(637,583,30,6,D)+rect(643,568,18,15,L)+poly('639 568 652 554 665 568',P)
  +`<g class="scene-windows"><path d="M645 570h14v11h-14Z"/><path d="M661 572 830 548v40l-169-9Z" opacity=".28"/></g>`+rect(676,650,34,20,L)+poly('672 650 693 636 714 650',P)+boat(566,676,.8),
 liftlock:()=>[[528,17],[552,13],[778,19],[802,14]].map(([x,r])=>tree(x,694,r)).join('')+[580,652,724].map(x=>rect(x,596,28,98,L)+rect(x,596,12,98,D)+rect(x-4,590,36,8,L)+rect(x-4,597,36,3,D)).join('')
  +rect(608,612,44,20,D)+rect(608,612,44,9,'var(--scene-water)')+rect(680,658,44,20,D)+rect(680,658,44,9,'var(--scene-water)')+rect(608,632,44,4,P)+rect(680,678,44,4,P)+windows([593,610,6,12],[665,610,6,12],[737,610,6,12]),
 pines:()=>`<path d="M470 652q90-30 190-12t330-6v20H470Z" fill="var(--scene-hill-far)"/>`+shore+poly('556 696l22-24 50-12 74 4 62 14 36 18',L)+poly('556 696l22-24 50-12 10 18-30 18',D)+[[602,674,74],[628,668,108],[660,668,132],[690,670,92],[722,676,62]].map(a=>pine(...a)).join('')+`<path d="M520 684q18 7 42 0l-4 6h-34Z" fill="${P}"/>`,
 suspension:()=>shore+line('M430 640Q510 640 578 566 654 668 730 566 800 640 890 640',4,L)+line(Array.from({length:22},(_,i)=>{const x=590+i*6.2,t=(x-578)/152,y=(1-t)**2*566+2*t*(1-t)*668+t*t*566;return `M${x.toFixed(1)} ${y.toFixed(1)}V644`;}).join(''),1.3,L)
  +[578,730].map(x=>rect(x-9,556,6,140,D)+rect(x+3,556,6,140,P)+rect(x-9,560,18,5,P)+rect(x-9,590,18,5,P)+rect(x-9,622,18,5,P)).join('')+rect(400,642,520,6,P)+rect(400,648,520,4,D)+boat(652,686,.75),
 cantilever:()=>shore+line('M470 650Q560 650 590 612 652 556 714 612 744 650 860 650',5,L)+line('M500 650 540 640l20 10 24-32 14 32 18-60 14 60 22-73 22 73 14-60 18 60 14-32 24 32 20-10 40 10',2.3,L)+rect(584,650,9,46,D)+rect(593,650,5,46,L)+rect(706,650,9,46,D)+rect(715,650,5,46,L)+rect(420,646,470,7,P)+boat(650,684,.8),
 dome:()=>shore+rect(572,644,160,50,L)+rect(572,644,20,50,D)+rect(566,639,172,6,D)+poly('616 640 652 620 688 640',L)+[620,634,648,662,676].map(x=>rect(x,646,5,48,D)).join('')+rect(628,602,48,18,L)+rect(628,602,18,18,D)+`<path d="M624 602a28 32 0 0 1 56 0Z" fill="${P}"/><path d="M624 602a28 32 0 0 1 28-32v32Z" fill="${D}"/>`+rect(647,556,10,14,L)+poly('645 556 652 542 659 556',P)+windows([598,656,7,10],[694,656,7,10],[708,656,7,10],[656,606,6,9])+boat(770,682,.9),
 parliament:()=>rect(540,650,230,44,L)+rect(540,650,28,44,D)+poly('536 650 550 628H630V650',"var(--mint)")+poly('674 650V628H758L772 650',"var(--mint)")+poly('536 650 550 628H562V650',D)
  +rect(637,572,30,122,L)+rect(637,572,12,122,D)+rect(634,568,36,5,D)+`<circle cx="654" cy="592" r="8" fill="${D}"/><circle cx="654" cy="592" r="5.5" fill="${L}"/>`+poly('637 568 652 520 667 568',"var(--mint)")+poly('637 568 652 520V568',D)+line('M652 522v-24',1.8)+poly('653 498h20v11h-20',P)
  +windows([580,662,6,12],[596,662,6,12],[612,662,6,12],[686,662,6,12],[702,662,6,12],[718,662,6,12],[734,662,6,12],[654,622,6,16]),
};
const LAKES=['harbour','lighthouse','pines','suspension','cantilever','dome'];
// Clouds stay clear of the hero text, which covers roughly x 290-640, y 290-545 on a phone.
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-92 0a15 15 0 0 1 0-30h22a19 19 0 0 1 19-21h20a25 25 0 0 1 47-6 22 22 0 0 1 38 9h8a18 18 0 0 1 18 18h20a15 15 0 0 1 0 30Z" fill="var(--scene-cloud-light)"/><path d="M-92 0a15 15 0 0 1-15-15h222A15 15 0 0 1 100 0Z" fill="var(--scene-cloud-dark)"/></g>`;
// The underside of an overcast layer: a run of flat scallops across the whole width.
const scallop=(y,sizes)=>{let d=`M1900-900V${y}`,x=1900,i=0;while(x>-900){const w=sizes[i++%sizes.length];d+=`a${w} ${w*.62} 0 0 1 ${-2*w} 0`;x-=2*w;}return d+'V-900Z';};
const mixTo=(a,b,p)=>`color-mix(in srgb,var(--scene-${b}) ${p}%,var(--scene-${a}))`;
export function landmark(art){return `<g class="scene-landmark" transform="translate(566 692) scale(1.16) translate(-620 -692)">${(LANDMARKS[art]||LANDMARKS.barn)()}</g>`;}
export function skyScene(art='barn'){
 const bands=[[392,'top','bottom',34],[474,'top','bottom',66],[546,'top','bottom',100],[604,'bottom','horizon',45],[648,'bottom','horizon',85]].map(([y,a,b,p],i)=>`<path d="M-700 ${y}q300 ${i%2?-26:26} 600 0t600 0 600 0 600 0V700H-700Z" style="fill:${mixTo(a,b,p)}"/>`).join('');
 const halo=[[620,9],[440,18],[300,30],[195,52],[115,78]].map(([r,p])=>`<circle r="${r}" style="fill:${mixTo('top','glow',p)}"/>`).join('');
 const stars=[[300,240],[352,392],[402,150],[452,330],[520,226],[566,408],[612,300],[668,182],[704,352],[760,250],[188,300],[90,410],[860,390],[930,230]].map(([x,y],i)=>i%3?`<circle cx="${x}" cy="${y}" r="${1.8+i%2}"/>`:`<path d="m${x} ${y-9} 2.2 6.8 6.8 2.2-6.8 2.2-2.2 6.8-2.2-6.8-6.8-2.2 6.8-2.2Z"/>`).join('');
 // Field strips fan out from the vanishing point (500,690).
 const edges=[-5200,-2700,-1500,-900,-520,-250,-40,120,250,750,880,1040,1250,1520,1900,2500,3700,6200],inks=['mid','front','mid','base','mid','crop','front','base','base','front','crop','mid','base','front','mid','front','base'];
 const strip=(i,fill)=>`<path d="M500 688 ${edges[i]} 1000H${edges[i+1]}Z" fill="${fill}"/>`;
 const fields=inks.map((ink,i)=>strip(i,ink==='crop'?'var(--scene-crop)':`var(--scene-hill-${ink})`)).join('');
 const snowfields=inks.map((ink,i)=>ink==='base'||i===8?'':strip(i,i%2?'#fbfaf3':'#dfe9ee')).join('');
 const marks=[.05,.13,.25,.42,.65,.92].map(z=>{const y=690+z*310,w=1.2+z*5.5,h=3+z*30;return `<path d="M${500-w} ${y}h${2*w}l${h*.05} ${h}h-${2*w+h*.1}Z"/>`;}).join('');
 const lights=Array.from({length:9},(_,i)=>{const z=(i+1)/9,y=690+z*300,half=10+z*216,r=1+z*3;return `<g style="--light:${9-i}"><circle cx="${500-half-5}" cy="${y}" r="${r}"/><circle cx="${500+half+5}" cy="${y}" r="${r}"/></g>`;}).join('');
 const rain=Array.from({length:46},(_,i)=>`<path class="scene-rain-drop" d="m${(i*173)%1100-20} ${(i*97)%760} -13 46" style="--fall-delay:-${(i%9)*.19}s;--fall-duration:${.9+(i%4)*.14}s"/>`).join('');
 const snow=Array.from({length:52},(_,i)=>`<circle class="scene-snowflake" cx="${(i*137)%1040-20}" cy="${(i*83)%860-60}" r="${2.2+(i%4)*1.3}" style="--fall-delay:-${i%11}s;--fall-duration:${7+i%7}s;--flake-drift:${i%2?-34:28}px"/>`).join('');
 return `<svg class="sky-scene" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <path d="M-1500-1000h4000v1800h-4000Z" fill="var(--scene-top)"/>${bands}
 <g class="scene-halo" id="scene-halo">${halo}</g>
 <g class="scene-stars" fill="#fff4dc">${stars}</g>
 <g class="scene-sun" id="scene-sun"><circle r="54" fill="#fff3cf"/><circle r="44" fill="var(--scene-sun)"/></g>
 <g class="scene-moon" id="scene-moon"><circle r="42" fill="#fff0cd"/><path d="M0-42a42 42 0 0 0 0 84 58 58 0 0 1 0-84Z" fill="#e7cf9f"/><circle cx="14" cy="-12" r="7" fill="#e7cf9f"/><circle cx="20" cy="14" r="4.5" fill="#e7cf9f"/></g>
 <g class="scene-clouds"><g class="scene-c1"><g class="scene-drift">${cloud(742,368,.52)}${cloud(80,520,.8)}</g></g><g class="scene-c2"><g class="scene-drift back">${cloud(356,604,.5)}${cloud(940,430,.9)}${cloud(-120,400,1)}</g></g><g class="scene-c3"><g class="scene-drift">${cloud(712,430,.48)}${cloud(470,640,.36)}${cloud(1200,330,1)}${cloud(120,350,.6)}</g></g></g>
 <g class="scene-canopy"><path d="${scallop(404,[70,96,58,84,110,66])}" fill="var(--scene-cloud-dark)"/><path d="${scallop(296,[92,64,108,76,58])}" fill="${mixTo('cloud-light','cloud-dark',45)}"/></g>
 ${LAKES.includes(art)?'':'<path d="M-800 668q300-26 620-10t620-8 560 4 800-6v60H-800Z" fill="var(--scene-hill-far)"/>'}
 <g class="scene-left-trees">${LAKES.includes(art)?'':[[330,15],[352,20],[300,18],[262,14],[232,20],[190,16],[150,20],[96,15],[40,20],[880,18],[930,14],[980,20]].map(([x,r])=>tree(x,692,r)).join('')}</g>
 ${landmark(art)}
 <path d="M-4000 688h9000v312h-9000Z" fill="var(--scene-hill-front)"/>${fields}
 <g class="scene-snow-ground">${snowfields}</g>
 <path d="M489 688 250 1000H750L511 688Z" fill="var(--scene-runway)"/><path d="M489 688 250 1000H500V688Z" fill="#fff" opacity=".07"/>
 <path d="M489.5 690 256 1000h13L491 690Zm19.5 0 222 310h13L510.5 690Z" fill="#fff4dc" opacity=".8"/>
 <g fill="#fff4dc" opacity=".92">${marks}</g>
 <g class="scene-runway-lights" fill="#ffd978">${lights}</g>
 <g class="scene-plane"><path d="M-62-16-20-15V-8L-61-12Z M62-16 20-15V-8L61-12Z" fill="var(--plane-shade)"/><path d="M-62-17Q0-13 62-17l-1 3.5Q0-8-61-13.5Z" fill="var(--plane-body)"/><path d="M-27-11-6 6M27-11 6 6M-5 9-14 19M5 9l9 10" fill="none" stroke="var(--plane-shade)" stroke-width="2.2"/><path d="M-21 1h42v3.2h-42Z" fill="var(--plane-body)"/><circle r="10" cy="1" fill="var(--plane-body)"/><path d="M0-9a10 10 0 0 0 0 20Z" fill="var(--plane-shade)"/><path d="M-1.8-33h3.6L3-6h-6Z" fill="var(--scene-sun)"/><path d="M-9.8-1H9.8l-.6 4H-9.2Z" fill="var(--scene-sun)"/><path d="M-16 15h4v8h-4Zm28 0h4v8h-4Z" fill="var(--scene-hill-base)"/><circle cx="-62" cy="-15" r="2" fill="#ff5d4f"/><circle cx="62" cy="-15" r="2" fill="#53d58a"/><circle class="scene-beacon" cy="-34" r="2.4" fill="#fff"/></g>
 <g class="scene-fog" fill="var(--scene-cloud-light)"><path d="M-900 560h1500a26 26 0 0 1 0 52H820a24 24 0 0 1 0 48H-900Z" opacity=".72"/><path d="M1900 640H390a28 28 0 0 0 0 56h-90a26 26 0 0 0 0 52h1600Z" opacity=".8"/></g>
 <g class="scene-rain" fill="none" stroke="var(--scene-cloud-light)" stroke-width="3.4">${rain}</g>
 <g class="scene-snow" fill="#fffdf4">${snow}</g>
 </svg>`;
}
