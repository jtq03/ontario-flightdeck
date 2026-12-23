import {AIRPORTS} from '../public/airports.js';
const IDS = AIRPORTS.map(a => a.id);
const PRODUCTS = ['metar', 'taf'];
const ORIGIN = 'https://aviationweather.gov';

export async function getProduct(product, { fetcher = fetch, cache, now = () => Date.now(), hours = 0, maxAge = 120 } = {}) {
  const url = `${ORIGIN}/api/data/${product}?ids=${IDS.join(',')}&format=json${hours ? `&hours=${hours}` : ''}`;
  const key = new Request(url);
  try {
    if (cache) {
      try {
        const cached = await cache.match(key);
        if (cached) return { ...await cached.json(), cached: true };
      } catch { /* Cache storage failure must not hide a live report. */ }
    }
    // NOAA's gateway returns the odd 502, so try a server error once more within one overall time limit.
    const request = {
      headers: { Accept: 'application/json', 'User-Agent': 'OntarioFlightdeck/0.4 (personal aviation weather dashboard)' },
      signal: AbortSignal.timeout(14000),
    };
    let response = await fetcher(url, request);
    if (response.status >= 500) response = await fetcher(url, request);
    if (!response.ok) throw new Error(`Source returned HTTP ${response.status}`);
    const records = response.status === 204 ? [] : await response.json();
    if (!Array.isArray(records)) throw new Error('Unexpected source response');
    const rawKey = product === 'metar' ? 'rawOb' : 'rawTAF';
    if (records.some(record => !record || !IDS.includes(record.icaoId) || typeof record[rawKey] !== 'string')) {
      throw new Error('Unexpected report format');
    }
    const data = { status: 'ok', fetchedAt: new Date(now()).toISOString(), records, cached: false };
    if (cache) {
      // The cached envelope retains the original fetch time. Never refresh timestamps on a cache hit.
      try { await cache.put(key, new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${maxAge}` },
      })); } catch { /* Serve the retrieved report even if cache storage fails. */ }
    }
    return data;
  } catch {
    return { status: 'unavailable', fetchedAt: null, records: [], cached: false,
      message: `${product.toUpperCase()} source unavailable. Check the official briefing source.` };
  }
}

const OUTLOOK_URL = `https://api.open-meteo.com/v1/forecast?latitude=${AIRPORTS.map(a=>a.lat).join(',')}&longitude=${AIRPORTS.map(a=>a.lon).join(',')}&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,is_day&forecast_days=2&timeformat=unixtime&timezone=GMT`;
export async function getOutlook({fetcher=fetch,cache,now=()=>Date.now()}={}) {
 const key=new Request(OUTLOOK_URL);
 try {
  if(cache){try{const hit=await cache.match(key);if(hit)return {...await hit.json(),cached:true};}catch{}}
  const response=await fetcher(OUTLOOK_URL,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('Model unavailable');
  const locations=await response.json();
  if(!Array.isArray(locations)||locations.length!==IDS.length)throw new Error('Unexpected locations');
  const fields=['temperature_2m','precipitation_probability','precipitation','weather_code','is_day'];
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  // One bad location drops only that airport, never everyone's forecast.
  const records=locations.flatMap((location,index)=>{try{
   const h=location.hourly;
   if(!finite(location.latitude)||!finite(location.longitude)||Math.abs(location.latitude-AIRPORTS[index].lat)>.15||Math.abs(location.longitude-AIRPORTS[index].lon)>.15)throw new Error('Unexpected forecast location');
   if(!Array.isArray(h?.time)||!h.time.length||fields.some(f=>!Array.isArray(h[f])||h[f].length!==h.time.length)||h.time.some(t=>!finite(t)))throw new Error('Unexpected forecast format');
   const units=location.hourly_units;
   if(units?.time!=='unixtime'||units.temperature_2m!=='°C'||units.precipitation_probability!=='%'||units.precipitation!=='mm')throw new Error('Unexpected units');
   return {icaoId:IDS[index],hours:h.time.map((time,i)=>({time,temp:finite(h.temperature_2m[i])?h.temperature_2m[i]:null,rainProbability:finite(h.precipitation_probability[i])&&h.precipitation_probability[i]>=0&&h.precipitation_probability[i]<=100?h.precipitation_probability[i]:null,precipitation:finite(h.precipitation[i])&&h.precipitation[i]>=0?h.precipitation[i]:null,code:finite(h.weather_code[i])?h.weather_code[i]:null,isDay:h.is_day[i]===1?true:h.is_day[i]===0?false:null}))};
  }catch{return [];}});
  if(!records.length)throw new Error('No usable forecast');
  const data={status:'ok',source:'Open-Meteo',fetchedAt:new Date(now()).toISOString(),records,cached:false};
  if(cache){try{await cache.put(key,Response.json(data,{headers:{'Cache-Control':'public, max-age=1800'}}));}catch{}}
  return data;
 }catch{return {status:'unavailable',source:'Open-Meteo',fetchedAt:null,records:[],message:'Hourly model forecast unavailable'};}
}

export async function handleRequest(request, env = {}, dependencies = {}) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) {
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  }
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  const json = (data, status = 200) => new Response(JSON.stringify(data), {status, headers});
  if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  if (request.method !== 'GET') return json({error: 'Method not allowed'}, 405);
  if (url.pathname === '/api/health') return json({status: 'ok', version: '0.4.1'});
  if (url.pathname === '/api/outlook') {
    if(url.search)return json({error:'This endpoint takes no parameters'},400);
    const outlook=await getOutlook(dependencies);
    return json(outlook,outlook.status==='ok'?200:503);
  }
  // Separate from /api/weather so a failed history request can never hide the current report.
  if (url.pathname === '/api/history') {
    if (url.search) return json({error: 'This endpoint takes no parameters'}, 400);
    const history = await getProduct('metar', {...dependencies, hours: 7, maxAge: 300});
    return json(history, history.status === 'ok' ? 200 : 503);
  }
  if (url.pathname !== '/api/weather') return json({error: 'Not found'}, 404);
  // Fixed stations and products: this cannot be used as an arbitrary URL proxy.
  if (url.search) return json({error: 'This endpoint takes no parameters'}, 400);
  const results = await Promise.all(PRODUCTS.map(product => getProduct(product, dependencies)));
  return json({source: 'NOAA Aviation Weather Center', stations: IDS,
    generatedAt: new Date().toISOString(), products: Object.fromEntries(PRODUCTS.map((p,i) => [p, results[i]])),
    notams: {status: 'not_connected', url: 'https://plan.navcanada.ca/wxrecall/'}},
    results.every(product => product.status === 'unavailable') ? 503 : 200);
}

export default {
  fetch(request, env) {
    return handleRequest(request, env, {cache: globalThis.caches?.default});
  },
};
