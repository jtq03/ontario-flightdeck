// Original, resolution-independent artwork. This is an illustrative airfield,
// not a map of the selected airport or its actual runway orientation.
export function skyScene(){
 const rain=Array.from({length:54},(_,i)=>{const x=(i*173)%820,y=(i*67)%390-80;return `<path class="scene-rain-drop" d="m${x} ${y} -5 21" style="--fall-delay:-${(i%9)*.23}s;--fall-duration:${1.1+(i%4)*.17}s"/>`;}).join('');
 const snow=Array.from({length:44},(_,i)=>`<circle class="scene-snowflake" cx="${(i*137)%820}" cy="${(i*83)%440-80}" r="${1.1+(i%4)*.65}" style="--fall-delay:-${i%11}s;--fall-duration:${7+i%7}s;--flake-drift:${i%2?-23:19}px"/>`).join('');
 const markings=[.07,.16,.29,.47,.7,.94].map(z=>{const y=345+z*175,w=1+z*3.2,h=2+z*17;return `<path d="M${400-w} ${y}h${2*w}v${h}h-${2*w}Z"/>`;}).join('');
 const lights=Array.from({length:9},(_,i)=>{const z=(i+1)/9,y=345+z*175,half=10+z*145,r=.5+z*1.2;return `<circle cx="${400-half-4}" cy="${y}" r="${r}"/><circle cx="${400+half+4}" cy="${y}" r="${r}"/>`;}).join('');
 const trees=Array.from({length:30},(_,i)=>{const x=i<15?i*22:515+(i-15)*22,y=350+(i%3)*2,r=3+(i%4)*1.7;return `<path d="M${x-r} ${y}q-${r*.6}-${r} ${r} -${r*1.8}q${r*1.7} ${r*.1} ${r} ${r*1.8}Z"/>`;}).join('');
 return `<svg class="sky-scene" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
 <linearGradient id="scene-sky" x2="0" y2="1"><stop stop-color="var(--scene-top)"/><stop offset=".7" stop-color="var(--scene-bottom)"/><stop offset="1" stop-color="var(--scene-horizon)"/></linearGradient>
 <radialGradient id="scene-glow"><stop stop-color="#ffdf99" stop-opacity=".55"/><stop offset=".55" stop-color="#ffdc98" stop-opacity=".13"/><stop offset="1" stop-color="#ffd39f" stop-opacity="0"/></radialGradient>
 <linearGradient id="scene-cloud" x2="0" y2="1"><stop stop-color="var(--scene-cloud-light)"/><stop offset="1" stop-color="var(--scene-cloud-dark)"/></linearGradient>
 <linearGradient id="scene-field" x2="0" y2="1"><stop stop-color="var(--scene-hill-front)"/><stop offset="1" stop-color="var(--scene-hill-base)"/></linearGradient>
 <linearGradient id="scene-tarmac" x2="0" y2="1"><stop stop-color="var(--scene-runway)"/><stop offset="1" stop-color="var(--scene-runway)"/></linearGradient>
 <linearGradient id="scene-fog" x2="0" y2="1"><stop stop-color="var(--scene-cloud-light)" stop-opacity="0"/><stop offset=".52" stop-color="var(--scene-cloud-light)" stop-opacity=".8"/><stop offset="1" stop-color="var(--scene-cloud-light)" stop-opacity=".22"/></linearGradient>
 <linearGradient id="scene-shade" x2="0" y2="1"><stop stop-color="#0b2539" stop-opacity="0"/><stop offset=".7" stop-color="#0b2539" stop-opacity="0"/><stop offset="1" stop-color="#0b2539" stop-opacity=".34"/></linearGradient>
 </defs><path d="M0 0h800v500H0Z" fill="url(#scene-sky)"/>
 <g class="scene-stars" fill="#f5eafa"><circle cx="244" cy="80" r="1.5"/><circle cx="312" cy="171" r="1"/><circle cx="361" cy="45" r="1.2"/><circle cx="462" cy="60" r="1"/><circle cx="542" cy="198" r="1.3"/><circle cx="595" cy="65" r="1.5"/><circle cx="657" cy="147" r="1"/><circle cx="200" cy="237" r="1.1"/><circle cx="402" cy="128" r=".8"/><circle cx="719" cy="239" r=".8"/><path d="m501 231 1.4 4.6 4.6 1.4-4.6 1.4-1.4 4.6-1.4-4.6-4.6-1.4 4.6-1.4Z"/></g>
 <g class="scene-sun"><circle id="scene-sun-glow" cx="400" cy="180" r="145" fill="url(#scene-glow)"/><circle id="scene-sun" cx="400" cy="180" r="28" fill="#ffdf8a"/></g>
 <path class="scene-moon" d="M498 139a29 29 0 1 1-32-38 25 25 0 0 0 32 38Z" fill="#f5e4c8"/>
 <g class="scene-cloud-field" fill="url(#scene-cloud)">
 <g class="scene-high-cloud"><path d="M-80 176c24-21 49-16 67-24 12-33 42-45 69-33 13-27 54-29 72 4 22-6 48 6 54 28 25-3 58 7 75 26Z"/><path d="M495 140c24-13 37-17 57-14 10-27 47-31 63-9 21-17 53-5 61 17 28-5 47 2 65 18H483Z"/></g>
 <g class="scene-low-cloud"><path d="M169 245c15-20 38-26 59-19 8-32 45-48 75-29 17-35 68-39 91-5 29-14 66 3 71 33 25-5 58 4 74 23H169Z"/><path d="M543 274c16-21 43-25 64-14 15-37 61-41 84-11 31-13 61 8 68 29 30-2 48 7 70 20H526Z"/></g></g>
 <g class="scene-canopy" fill="url(#scene-cloud)"><path d="M-50 0h900v183c-27 35-68 46-105 32-25 29-72 37-101 8-29 42-85 44-115 8-34 46-86 46-119 15-31 33-77 34-108 2-36 29-79 25-103-5-39 27-82 7-98-18-57 9-101-8-151-42Z"/><path d="M-60 177c64-18 80-3 117 12 44-17 91-1 112 27 33-28 85-20 108 15 35-22 77-10 97 16 42-20 80-10 104 19 36-26 90-20 116 11 61-19 95-3 135 23 37-18 72-12 111 9v39H-60Z" opacity=".6"/></g>
 <path d="M0 352c117-13 217-5 316-10 169-8 298 6 484-12v170H0Z" fill="var(--scene-hill-far)"/>
 <g class="scene-tree-line" fill="var(--scene-hill-mid)">${trees}</g>
 <path d="M0 379c157-23 296-13 407-14 153-1 244-13 393-5v140H0Z" fill="var(--scene-hill-mid)"/>
 <path d="M0 408c146-19 282-8 402-17 172-12 272 3 398-6v115H0Z" fill="url(#scene-field)"/>
 <g class="scene-field-detail" fill="none" stroke="var(--scene-hill-far)" stroke-width=".8" opacity=".27"><path d="M0 428q122-12 275-4M0 459q103-9 232-5M566 425q110-7 234-13M614 457q90-7 186-6"/><path d="m160 388-84 112m594-118 91 118" opacity=".5"/></g>
 <g class="scene-snow-ground" fill="#edf3f6"><path d="M0 371c149-11 285-9 379-13l-10 13c-144 4-249 2-369 16Z"/><path d="M420 360c150 0 245-13 380-8v45c-132 8-235-7-363-1Z"/><path d="M0 406c123-9 253-7 343-8l-21 102H0Z"/><path d="M454 395c147-8 240 0 346-6v111H484Z"/></g>
 <g class="scene-tower"><path d="M282 355h27v4h-27Zm8-32h11v33h-11Z" fill="var(--scene-hill-base)"/><path d="m284 315 5-6h13l6 6v10h-24Z" fill="var(--scene-hill-base)"/><path d="M287 316h18v5h-18Z" fill="var(--scene-cloud-light)" opacity=".7"/><path d="M295 300v10" stroke="var(--scene-hill-base)" stroke-width="1.5"/><path d="M226 351h41v10h-41Zm-4 0 13-8h24l12 8Z" fill="var(--scene-hill-base)"/></g>
 <path d="m391 345-146 175h310L409 345Z" fill="url(#scene-tarmac)"/>
 <g fill="none" stroke="#e7edeb" stroke-opacity=".53" stroke-width="1.1"><path d="m391 347-144 173m162-173 144 173"/></g>
 <g class="scene-runway-markings" fill="#e7eae4" opacity=".87">${markings}<path d="m280 493-12 16h7l12-16Zm14 0-11 16h7l11-16Zm14 0-10 16h7l10-16Zm14 0-9 16h7l9-16Zm156 0 9 16h-7l-9-16Zm14 0 10 16h-7l-10-16Zm14 0 11 16h-7l-11-16Zm14 0 12 16h-7l-12-16Z"/></g>
 <g class="scene-runway-lights" fill="#ffe3a4">${lights}</g>
 <path class="scene-fog" d="M0 90h800v410H0Z" fill="url(#scene-fog)"/>
 <g class="scene-rain" fill="none" stroke="#e3f0f7" stroke-width="1.25" stroke-linecap="round">${rain}</g>
 <g class="scene-snow" fill="#f7fbff">${snow}</g>
 <path d="M0 0h800v500H0Z" fill="url(#scene-shade)"/>
 </svg>`;
}
