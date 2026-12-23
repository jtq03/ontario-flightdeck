import {Resvg} from '@resvg/resvg-js';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const at=path=>new URL(`../public/${path}`,import.meta.url);
const svg=await readFile(at('icon.svg'),'utf8');
const png=(source,width,options={})=>new Resvg(source,{fitTo:{mode:'width',value:width},...options}).render().asPng();
for(const size of [192,512])await writeFile(at(`icon-${size}.png`),png(svg,size));
// iOS shows these while the app boots. They match .launch in style.css, so the takeoff starts without a flash.
const SCREENS=[[375,667,2],[414,896,2],[375,812,3],[390,844,3],[393,852,3],[402,874,3],[414,896,3],[420,912,3],[428,926,3],[430,932,3],[440,956,3]];
await mkdir(at('startup/'),{recursive:true});
const inner=svg.trim().replace(/^<svg[^>]*>|<\/svg>$/g,'');
const links=[];
for(const [w,h,ratio] of SCREENS){
 const x=(w-84)/2,y=(h-84-18-28)/2,name=`startup/${w}x${h}@${ratio}.png`;
 const page=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#599bb3"/><clipPath id="round"><rect width="512" height="512" rx="122"/></clipPath><g transform="translate(${x} ${y}) scale(${84/512})" clip-path="url(#round)">${inner}</g></svg>`;
 await writeFile(at(name),png(page,w*ratio));
 links.push(`<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)" href="./${name}">`);
}
const html=await readFile(at('index.html'),'utf8');
await writeFile(at('index.html'),html.replace(/(<!-- startup-images:begin[^>]*-->)[\s\S]*?(<!-- startup-images:end -->)/,`$1\n${links.join('\n')}\n$2`));
