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
const CHANGSHA_CITY = '长沙';
const CHANGSHA_CITY_CODE = '0731';
const WUHAN_CITY_CODE = '027';
const CHANGSHA_ADCODE = '430100';

const POI_QUERIES = [
  ['hotel', '吉悦酒店长沙五一广场店', CHANGSHA_CITY],
  ['cs_south', '长沙南站', CHANGSHA_CITY],
  ['wuyi', '五一广场', CHANGSHA_CITY],
  ['chaozong', '潮宗街历史文化街区', CHANGSHA_CITY],
  ['dufu', '杜甫江阁', CHANGSHA_CITY],
  ['pozi', '坡子街', CHANGSHA_CITY],
  ['dongguashan', '冬瓜山肉肠', CHANGSHA_CITY],
  ['hunan_museum', '湖南博物院', CHANGSHA_CITY],
  ['jiandu', '长沙简牍博物馆', CHANGSHA_CITY],
  ['tianxinge', '天心阁', CHANGSHA_CITY],
  ['wenheyou', '长沙文和友(海信广场店)', CHANGSHA_CITY],
  ['martyrs_park', '湖南烈士公园南门', CHANGSHA_CITY],
  ['xie_art', '谢子龙影像艺术馆', CHANGSHA_CITY],
  ['lizijian_art', '李自健美术馆', CHANGSHA_CITY],
  ['taiping', '太平老街', CHANGSHA_CITY],
  ['ifs', '长沙国金中心IFS', CHANGSHA_CITY],
  ['orange_isle', '橘子洲景区', CHANGSHA_CITY],
  ['denggaolu', '登高路美食街', CHANGSHA_CITY],
  ['yuelu_academy', '岳麓书院', CHANGSHA_CITY],
  ['aiwan', '爱晚亭', CHANGSHA_CITY],
  ['wh_station', '武汉站', '武汉'],
  ['hk_station', '汉口站', '武汉'],
];

const LEGS = [
  ['cs_south_to_hotel', 'cs_south', 'hotel', CHANGSHA_CITY_CODE],
  ['hotel_to_chaozong', 'hotel', 'chaozong', CHANGSHA_CITY_CODE],
  ['d1_chaozong_to_dufu', 'chaozong', 'dufu', CHANGSHA_CITY_CODE],
  ['d1_dufu_to_pozi', 'dufu', 'pozi', CHANGSHA_CITY_CODE],
  ['pozi_to_hotel', 'pozi', 'hotel', CHANGSHA_CITY_CODE],
  ['dongguashan_to_hotel', 'dongguashan', 'hotel', CHANGSHA_CITY_CODE],
  ['hotel_to_jiandu', 'hotel', 'jiandu', CHANGSHA_CITY_CODE],
  ['jiandu_to_tianxinge', 'jiandu', 'tianxinge', CHANGSHA_CITY_CODE],
  ['tianxinge_to_xie', 'tianxinge', 'xie_art', CHANGSHA_CITY_CODE],
  ['d2_xie_to_lizijian', 'xie_art', 'lizijian_art', CHANGSHA_CITY_CODE],
  ['xie_to_wenheyou', 'xie_art', 'wenheyou', CHANGSHA_CITY_CODE],
  ['wenheyou_to_hotel', 'wenheyou', 'hotel', CHANGSHA_CITY_CODE],
  ['ifs_to_hotel', 'ifs', 'hotel', CHANGSHA_CITY_CODE],
  ['hotel_to_orange', 'hotel', 'orange_isle', CHANGSHA_CITY_CODE],
  ['orange_to_hotel', 'orange_isle', 'hotel', CHANGSHA_CITY_CODE],
  ['hotel_to_cs_south', 'hotel', 'cs_south', CHANGSHA_CITY_CODE],
  ['wh_to_hk', 'wh_station', 'hk_station', WUHAN_CITY_CODE],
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
    { address: '长沙南站', city: CHANGSHA_CITY },
    apiKey,
  );
  const first = data.geocodes?.[0];
  if (!first?.location) {
    throw new Error('Geocode check returned no coordinates for 长沙南站.');
  }
  console.log(
    JSON.stringify({
      ok: true,
      poi: first.formatted_address || '长沙南站',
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
    { city: CHANGSHA_ADCODE, extensions: 'all' },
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
