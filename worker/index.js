const IDS = ['CYKF', 'CYXU', 'CYYZ'];
const PRODUCTS = ['metar', 'taf'];
const ORIGIN = 'https://aviationweather.gov';

export async function getProduct(product, { fetcher = fetch, cache, now = () => Date.now() } = {}) {
  const url = `${ORIGIN}/api/data/${product}?ids=${IDS.join(',')}&format=json`;
  const key = new Request(url);
  try {
    if (cache) {
      try {
        const cached = await cache.match(key);
        if (cached) return { ...await cached.json(), cached: true };
      } catch { /* Cache storage failure must not hide a live report. */ }
    }
    const response = await fetcher(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'OntarioFlightdeck/0.1 (personal aviation weather dashboard)' },
      signal: AbortSignal.timeout(12000),
    });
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
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=120' },
      })); } catch { /* Serve the retrieved report even if cache storage fails. */ }
    }
    return data;
  } catch {
    return { status: 'unavailable', fetchedAt: null, records: [], cached: false,
      message: `${product.toUpperCase()} source unavailable. Check the official briefing source.` };
  }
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
  if (url.pathname === '/api/health') return json({status: 'ok', version: '0.1.0'});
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
