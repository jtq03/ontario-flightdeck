import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {handleRequest} from '../worker/index.js';
import {sampleFetcher} from './sample-weather.mjs';
const sample=process.env.SAMPLE;
const dependencies=sample?{fetcher:sampleFetcher(sample)}:{};
const root=fileURLToPath(new URL('../public/',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const port=Number(process.env.PORT||4173);
const cacheEntries=new Map();
const cache={async match(key){const item=cacheEntries.get(key.url);return item&&item.expiry>Date.now()?item.response.clone():undefined;},async put(key,response){cacheEntries.set(key.url,{response:response.clone(),expiry:Date.now()+120000});}};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,`http://localhost:${port}`);
  if(url.pathname==='/config.js'){res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});res.end("window.FLIGHTDECK_CONFIG = { apiBase: '' };");return;}
  if(url.pathname.startsWith('/api/')){
   const response=await handleRequest(new Request(url,{method:req.method}),{}, {cache,...dependencies});
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!path.startsWith(root)){res.writeHead(403);res.end();return;}
  const data=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Flightdeck preview: http://127.0.0.1:${port}${sample?` (SAMPLE weather: ${sample})`:''}`));
