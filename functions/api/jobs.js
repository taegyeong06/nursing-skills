/* Rnloom v2.5.1 — 지역별 병원 채용공고 API (Cloudflare Pages Function: GET /api/jobs)
   - GitHub Actions 수집 워커(scripts/jobs_collector.py)가 2시간마다 갱신하는 jobs-data.json 스냅샷을
     같은 배포(정적 자산)에서 읽어 필터링해 돌려줍니다.
   - 쿼리: ?region=seoul|all · ?category=rn_new|rn_exp|lpn · ?q=검색어 · ?active=1(마감일 오늘 이후만)
   - GitHub Pages(정적)에는 Functions 가 없으므로 클라이언트가 같은 경로의 jobs-data.json 을 직접 읽습니다. */
const REGIONS = ['seoul', 'gyeonggi', 'incheon', 'busan', 'daegu', 'daejeon', 'sejong', 'gwangju', 'ulsan',
  'gangwon', 'chungbuk', 'chungnam', 'jeonbuk', 'jeonnam', 'gyeongbuk', 'gyeongnam', 'jeju'];
const CATS = ['rn_new', 'rn_exp', 'lpn'];

function json(data, status, extra) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'Access-Control-Allow-Origin': '*'
    }, extra || {})
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' } });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  let data = null;
  try {
    const assetUrl = new URL('/jobs-data.json', url.origin).toString();
    let r = null;
    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      r = await env.ASSETS.fetch(new Request(assetUrl));
    }
    if (!r || !r.ok) r = await fetch(assetUrl, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (r && r.ok) data = await r.json();
  } catch (e) { data = null; }
  if (!data || !Array.isArray(data.jobs)) {
    return json({ ok: false, error: 'jobs_unavailable' }, 503, { 'Cache-Control': 'no-store' });
  }
  const region = (url.searchParams.get('region') || '').trim();
  const category = (url.searchParams.get('category') || '').trim();
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const activeOnly = url.searchParams.get('active') === '1';
  const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  let jobs = data.jobs.slice();
  if (activeOnly) jobs = jobs.filter(j => (j.deadline || '') >= today);
  if (region && region !== 'all' && REGIONS.indexOf(region) !== -1) {
    jobs = jobs.filter(j => Array.isArray(j.regions) && j.regions.indexOf(region) !== -1);
  }
  if (category && CATS.indexOf(category) !== -1) {
    jobs = jobs.filter(j => Array.isArray(j.tags) && j.tags.indexOf(category) !== -1);
  }
  if (q) {
    jobs = jobs.filter(j => {
      const hay = [j.title, j.hospital, j.org, (j.fields || []).join(' '), (j.regions || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  return json({
    ok: true,
    version: data.version || '2.35.0',
    source: data.source || 'alio',
    sourceName: data.sourceName || '알리오 공공기관 채용정보',
    sourceOrg: data.sourceOrg || '재정경제부 알리오(ALIO)',
    sourceUrl: data.sourceUrl || 'https://job.alio.go.kr/recruit.do',
    updatedAt: data.updatedAt || '',
    fetchedAt: data.fetchedAt || '',
    hash: data.hash || '',
    total: data.jobs.length,
    matched: jobs.length,
    counts: data.counts || {},
    jobs: jobs
  });
}
