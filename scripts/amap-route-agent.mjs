/**
 * Offline Amap Web Service routing & weather helper for trip guides.
 *
 * Reads the API key exclusively from process.env.AMAP_WEB_SERVICE_KEY and
 * never logs or persists the key value.
 *
 * Usage:
 *   node scripts/amap-route-agent.mjs --check
 *   node scripts/amap-route-agent.mjs
 */

const AMAP_BASE = 'https://restapi.amap.com';
const HEFEI_CITY = '合肥';
const WUHAN_CITY = '武汉';
const WUHAN_CITY_CODE = '027';
const WUHAN_ADCODE = '420100';

const POI_QUERIES = [
  ['hefei', '合肥市人民政府', HEFEI_CITY],
  ['homestay', '宝利金国际广场', WUHAN_CITY],
  ['jianghanguan', '江汉关博物馆', WUHAN_CITY],
  ['wh_ferry', '武汉轮渡武汉关码头', WUHAN_CITY],
  ['zhonghua_ferry', '中华路1号码头', WUHAN_CITY],
  ['liangdaojie', '粮道街', WUHAN_CITY],
  ['yellow_crane', '黄鹤楼公园', WUHAN_CITY],
  ['xinhai', '辛亥革命博物院北区', WUHAN_CITY],
  ['donghu_lidao', '东湖绿道梨园广场', WUHAN_CITY],
  ['wansongyuan', '万松园雪松路美食街', WUHAN_CITY],
  ['lihuangpi', '黎黄陂路', WUHAN_CITY],
  ['bagong', '巴公房子', WUHAN_CITY],
  ['baocheng', '保成路夜市', WUHAN_CITY],
  ['xiaomin', '小民大排档江汉路店', WUHAN_CITY],
  ['hubei_museum', '湖北省博物馆', WUHAN_CITY],
];

const LEGS = [
  ['homestay_to_jianghanguan', 'homestay', 'jianghanguan', WUHAN_CITY_CODE],
  ['homestay_to_lihuangpi', 'homestay', 'lihuangpi', WUHAN_CITY_CODE],
  ['homestay_to_xiaomin', 'homestay', 'xiaomin', WUHAN_CITY_CODE],
  ['homestay_to_baocheng', 'homestay', 'baocheng', WUHAN_CITY_CODE],
  ['homestay_to_wh_ferry', 'homestay', 'wh_ferry', WUHAN_CITY_CODE],
  ['zhonghua_to_liangdaojie', 'zhonghua_ferry', 'liangdaojie', WUHAN_CITY_CODE],
  ['liangdaojie_to_yellow_crane', 'liangdaojie', 'yellow_crane', WUHAN_CITY_CODE],
  ['yellow_crane_to_donghu', 'yellow_crane', 'donghu_lidao', WUHAN_CITY_CODE],
  ['donghu_to_wansongyuan', 'donghu_lidao', 'wansongyuan', WUHAN_CITY_CODE],
  ['wansongyuan_to_homestay', 'wansongyuan', 'homestay', WUHAN_CITY_CODE],
  ['homestay_to_hubei_museum', 'homestay', 'hubei_museum', WUHAN_CITY_CODE],
];

function getApiKey() {
  const key = (process.env.AMAP_WEB_SERVICE_KEY || '').trim();
  if (!key) {
    console.error(
      'Missing AMAP_WEB_SERVICE_KEY environment variable. Export your Amap Web Service key before running this script.',
    );
    process.exit(1);
  }
  return key;
}

async function amapGet(path, params, apiKey) {
  const url = new URL(`${AMAP_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  url.searchParams.set('key', apiKey);

  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    throw new Error(`Amap request failed (${path}): HTTP ${response.status}`);
  }
  const data = await response.json();
  if (data.status !== '1') {
    throw new Error(`Amap API error (${path}): ${data.info || 'UNKNOWN'} (${data.infocode || '-'})`);
  }
  return data;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runCheck(apiKey) {
  const data = await amapGet(
    '/v3/geocode/geo',
    { address: '宝利金国际广场', city: WUHAN_CITY },
    apiKey,
  );
  const first = data.geocodes?.[0];
  if (!first?.location) {
    throw new Error('Geocode check returned no coordinates for 宝利金国际广场.');
  }
  console.log(
    JSON.stringify({
      ok: true,
      poi: first.formatted_address || '宝利金国际广场',
      location: first.location,
    }),
  );
}

async function runFull(apiKey) {
  const pois = {};
  for (const [id, keywords, city] of POI_QUERIES) {
    const res = await amapGet(
      '/v3/place/text',
      { keywords, city, citylimit: 'true', offset: 3, page: 1 },
      apiKey,
    );
    const top = res.pois?.[0];
    if (top?.location) {
      pois[id] = {
        name: top.name,
        location: top.location,
        address: top.address,
      };
    }
    await sleep(150);
  }

  const weather = await amapGet(
    '/v3/weather/weatherInfo',
    { city: WUHAN_ADCODE, extensions: 'all' },
    apiKey,
  );

  const legs = {};
  for (const [legId, srcId, dstId, cityCode] of LEGS) {
    const src = pois[srcId];
    const dst = pois[dstId];
    if (!src || !dst) continue;

    const record = {
      from: src.name,
      to: dst.name,
      from_loc: src.location,
      to_loc: dst.location,
    };

    const transit = await amapGet(
      '/v5/direction/transit/integrated',
      {
        origin: src.location,
        destination: dst.location,
        city1: cityCode,
        city2: cityCode,
        strategy: '0',
        show_fields: 'cost',
      },
      apiKey,
    );
    const t0 = transit.route?.transits?.[0];
    if (t0) {
      const lines = (t0.segments || [])
        .map((seg) => seg.bus?.buslines?.[0]?.name || '')
        .filter(Boolean);
      record.transit = {
        distance_m: Math.round(Number(t0.distance || 0)),
        duration_min: Math.round(Number(t0.cost?.duration || 0) / 60),
        transit_fee: t0.cost?.transit_fee || '',
        walking_m: Math.round(Number(t0.walking_distance || 0)),
        lines,
      };
    }

    const driving = await amapGet(
      '/v5/direction/driving',
      {
        origin: src.location,
        destination: dst.location,
        strategy: '32',
        show_fields: 'cost',
      },
      apiKey,
    );
    const d0 = driving.route?.paths?.[0];
    if (d0) {
      record.driving = {
        distance_m: Math.round(Number(d0.distance || 0)),
        duration_min: Math.round(Number(d0.cost?.duration || 0) / 60),
        taxi_cost: driving.route?.taxi_cost || '',
      };
    }

    const walking = await amapGet(
      '/v5/direction/walking',
      {
        origin: src.location,
        destination: dst.location,
        show_fields: 'cost',
      },
      apiKey,
    );
    const w0 = walking.route?.paths?.[0];
    if (w0) {
      record.walking = {
        distance_m: Math.round(Number(w0.distance || 0)),
        duration_min: Math.round(Number(w0.cost?.duration || 0) / 60),
      };
    }

    legs[legId] = record;
    await sleep(200);
  }

  console.log(
    JSON.stringify(
      {
        pois,
        weather: weather.forecasts?.[0] || null,
        legs,
      },
      null,
      2,
    ),
  );
}

async function main() {
  const apiKey = getApiKey();
  if (process.argv.includes('--check')) {
    await runCheck(apiKey);
    return;
  }
  await runFull(apiKey);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
