import {readFile,writeFile,mkdir} from 'node:fs/promises';
const original=await readFile(new URL('../node_modules/suncalc/suncalc.js',import.meta.url),'utf8');
const start="(function () { 'use strict';";
const end='// export as Node module / AMD module / browser variable';
if(!original.includes(start)||!original.includes(end))throw new Error('Unexpected SunCalc source wrapper');
const module=original.slice(0,original.indexOf(end)).replace(start,"'use strict';")+'\nexport default SunCalc;\n';
await mkdir(new URL('../public/vendor/',import.meta.url),{recursive:true});
await writeFile(new URL('../public/vendor/suncalc.js',import.meta.url),module);
await writeFile(new URL('../public/vendor/SUNCALC-LICENSE.txt',import.meta.url),await readFile(new URL('../node_modules/suncalc/LICENSE',import.meta.url)));
