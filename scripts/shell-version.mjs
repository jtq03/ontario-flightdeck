import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=new URL('../public/',import.meta.url);
export async function shellVersion(){
 const sw=await readFile(new URL('sw.js',dir),'utf8');
 const files=[...new Set(sw.match(/const FILES=\[(.*?)\];/s)[1].match(/'([^']+)'/g).map(f=>f.slice(1,-1).split('?')[0]).map(f=>f==='./'?'./index.html':f))];
 const hash=createHash('sha256').update(sw.replace(/const VERSION='[^']*'/,''));
 for(const file of files)hash.update(file).update(await readFile(new URL(file,dir)));
 return {expected:hash.digest('hex').slice(0,10),current:sw.match(/const VERSION='([^']*)'/)[1],files,sw};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const {expected,sw}=await shellVersion();
 await writeFile(new URL('sw.js',dir),sw.replace(/const VERSION='[^']*'/,`const VERSION='${expected}'`));
 console.log(`Shell version ${expected}`);
}
