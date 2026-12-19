/* Rnloom — 낱알 실시간 검색 (Cloudflare Pages Function: GET|POST /api/pill-search?q=TYLENOL)
   - 사용자가 입력한 각인·제품명을 식품의약품안전처 의약품안전나라 '의약품식별표시검색'에서 서버가 대신 조회해
     실제 허가 의약품(제품명·앞/뒷면 각인·모양·제조사·효능·용법·주의사항·출처 URL)을 반환합니다.
   - API 키가 필요 없는 공개 페이지 조회이며, 남용 방지를 위해 IP당 일일 한도(기본 60회, env.PILL_SEARCH_DAILY_LIMIT)
     와 인메모리 응답 캐시(30분, 최대 200건)를 적용합니다.
   - 응답: { ok, q, queryKind, source, sourceUrl, total, items:[{name,imprintFront,imprintBack,shape,maker,itemSeq,ingredient,effect,usage,caution,url,matchScore}], cached, rate } */

import { searchMfds, enrichMfdsItems, rankByTokens, identitySearchUrl, MFDS_ORIGIN } from '../_pill-mfds.js';

const ALLOWED_ORIGINS = [
  'https://rnloom.pages.dev',
  'https://nursemate.pages.dev',
  'https://taegyeong06.github.io'
];
const DAILY_LIMIT = 60;
const CACHE_TTL = 30 * 60 * 1000;
const CACHE_MAX = 200;
const DAILY = new Map();
const CACHE = new Map();

function kstDay() { return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); }
function dayBucket(ip) {
  const day = kstDay();
  let b = DAILY.get(ip);
  if (!b || b.day !== day) { b = { day, used: 0 }; DAILY.set(ip, b); }
  if (DAILY.size > 8000) { for (const k of DAILY.keys()) { DAILY.delete(k); if (DAILY.size <= 6000) break; } }
  return b;
}
function corsHeaders(origin, methods) {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  const h = { 'Cache-Control': 'no-store' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Vary'] = 'Origin';
    h['Access-Control-Allow-Methods'] = methods || 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return h;
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders(origin))
  });
}

export async function onRequestOptions(context) {
  const origin = context.request.headers.get('Origin') || '';
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export async function onRequestGet(context) { return handle(context); }
export async function onRequestPost(context) { return handle(context); }

function normalizeQuery(raw) {
  let q = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
  q = q.replace(/[\u0000-\u001f\u007f]/g, '');
  return q.slice(0, 40);
}

function looksLikeName(q) {
  return /[가-힣]/.test(q);
}

async function handle(context) {
  const { request, env } = context;
  const origin = request.headers.get('Origin') || '';
  const ip = (request.headers.get('CF-Connecting-IP') || '0.0.0.0').trim();
  let q = '';
  let reqLimit = 6;
  try {
    if (request.method === 'POST') {
      const body = await request.json();
      q = normalizeQuery(body && body.q);
      const l = parseInt(body && body.limit, 10);
      if (isFinite(l) && l > 0) reqLimit = Math.min(8, l);
    } else {
      const u = new URL(request.url);
      q = normalizeQuery(u.searchParams.get('q'));
      const l = parseInt(u.searchParams.get('limit') || '', 10);
      if (isFinite(l) && l > 0) reqLimit = Math.min(8, l);
    }
  } catch (e) {
    return json({ ok: false, code: 'BAD_REQUEST', error: '요청 형식이 올바르지 않아요.' }, 400, origin);
  }
  if (!q) return json({ ok: false, code: 'EMPTY_Q', error: '검색할 각인이나 제품명을 입력해 주세요.' }, 400, origin);
  if (q.length < 2) return json({ ok: false, code: 'TOO_SHORT', error: '2글자 이상 입력해 주세요 (예: TYLENOL, 타이레놀).' }, 400, origin);

  const limit = Math.max(1, parseInt((env && env.PILL_SEARCH_DAILY_LIMIT) || '', 10) || DAILY_LIMIT);
  const cacheKey = q.toLowerCase();
  const now = Date.now();
  const hit = CACHE.get(cacheKey);
  if (hit && now - hit.at < CACHE_TTL) {
    const data = Object.assign({}, hit.data, { cached: true });
    data.items = (data.items || []).slice(0, reqLimit);
    return json(data, 200, origin);
  }

  const bucket = dayBucket(ip);
  if (bucket.used >= limit) {
    return json({
      ok: false, code: 'DAILY_LIMIT',
      error: '오늘 실시간 식약처 검색 사용 한도(' + limit + '회)를 모두 썼어요. 잠시 후 다시 이용하거나 아래 공식 낱알검색을 이용해 주세요.',
      sourceUrl: identitySearchUrl(q, looksLikeName(q) ? 'name' : 'imprint'),
      rate: { limit, used: bucket.used, remaining: 0 }
    }, 429, origin);
  }
  bucket.used += 1;

  const kind = looksLikeName(q) ? 'name' : 'imprint';
  let res = await searchMfds({ q, mode: kind });
  let usedKind = kind;
  let usedQ = q;
  /* 이름 검색이 비었으면 공백 앞 첫 단어로 재시도(예: "타이레놀 500") */
  if ((!res.ok || !res.items.length) && kind === 'name' && q.indexOf(' ') !== -1) {
    const head = q.split(' ')[0];
    if (head.length >= 2) {
      const res2 = await searchMfds({ q: head, mode: 'name' });
      if (res2.ok && res2.items.length) { res = res2; usedQ = head; }
    }
  }
  /* 한글 검색이 비었으면 각인(영문)으로도 한 번 더 (예: 제품명에 없는 영문 각인 혼합 입력) */
  if ((!res.ok || !res.items.length) && kind === 'name') {
    const ascii = (q.match(/[A-Za-z0-9]+/g) || []).sort((a, b) => b.length - a.length)[0];
    if (ascii && ascii.length >= 2) {
      const res3 = await searchMfds({ q: ascii, mode: 'imprint' });
      if (res3.ok && res3.items.length) { res = res3; usedKind = 'imprint'; usedQ = ascii; }
    }
  }

  if (!res.ok) {
    return json({
      ok: false, code: 'MFDS_FAIL',
      error: '식약처 실시간 검색에 연결하지 못했어요. 잠시 후 다시 시도하거나 아래 공식 낱알검색을 열어 주세요.',
      sourceUrl: identitySearchUrl(q, kind),
      rate: { limit, used: bucket.used, remaining: Math.max(0, limit - bucket.used) }
    }, 502, origin);
  }

  let items = res.items.slice(0, Math.max(reqLimit, 4));
  if (usedKind === 'imprint') items = rankByTokens(items, [usedQ], items.length);
  items = items.slice(0, reqLimit);
  try {
    items = await enrichMfdsItems(items, 1);
  } catch (e) { items = items.map((it) => Object.assign({ ingredient: '' }, it)); }

  const payload = {
    ok: true,
    q,
    queryKind: usedKind,
    source: 'mfds',
    sourceName: '식품의약품안전처 의약품안전나라 의약품식별표시검색',
    sourceUrl: identitySearchUrl(usedQ, usedKind),
    officialSiteUrl: MFDS_ORIGIN,
    total: res.total,
    items,
    rate: { limit, used: bucket.used, remaining: Math.max(0, limit - bucket.used) }
  };
  if (CACHE.size >= CACHE_MAX) { const k0 = CACHE.keys().next().value; CACHE.delete(k0); }
  CACHE.set(cacheKey, { at: now, data: payload });
  return json(Object.assign({ cached: false }, payload), 200, origin);
}
