import {Resvg} from '@resvg/resvg-js';
import {readFile,writeFile} from 'node:fs/promises';
const svg=await readFile(new URL('../public/icon.svg',import.meta.url),'utf8');
for(const size of [192,512])await writeFile(new URL(`../public/icon-${size}.png`,import.meta.url),new Resvg(svg,{fitTo:{mode:'width',value:size}}).render().asPng());
