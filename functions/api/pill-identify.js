/* Rnloom — AI 알약 사진 자동 판독 (Cloudflare Pages Function: POST /api/pill-identify)
   - Cloudflare Pages 서버 환경변수(Secret) env.GEMINI_API_KEY 로 Google Gemini Vision API를 호출합니다. 키는 프론트엔드·응답·에러 메시지에 절대 노출되지 않습니다.
   - 요청: { image: "data:image/jpeg;base64,..." } (클라이언트에서 최대 1024px JPEG로 압축해 전송)
   - 응답: { ok:true, model, observed:{ color, colorNote, shape, shapeNote, score, imprintFront, imprintBack, imprints, description },
             candidates:[ { name, ingredient, confidence, reason } ], rate:{ limit, used, remaining } }
   - 구조화 JSON 응답(responseSchema)으로 관찰된 색상·모양·분할선·각인 + 추정 제품명·성분 후보를 받아, 프론트에서 pill-db.js(알약 DB)와 대조합니다.
   - 남용 방지: 요청 크기 제한(약 2.6MB data URL) · IP당 일일 한도(기본 15회, env.PILL_AI_DAILY_LIMIT 로 조정) · 동시 요청 방지 타임아웃(28초)
   - 환경변수(선택): GEMINI_MODEL(기본 gemini-3.5-flash-lite → 실패 시 gemini-flash-lite-latest · gemini-3.8-flash 순 폴백)
   ※ 레이트 리밋 카운터는 아이솔레이트 메모리 기준입니다(전 세계 공유 카운터가 아니므로 보조적 제한). */

import { searchMfds, enrichMfdsItems, rankByTokens, identitySearchUrl, normImprintToken, ingredientFromName, itemDetailUrl } from '../_pill-mfds.js';

const ALLOWED_ORIGINS = [
  'https://rnloom.pages.dev',
  'https://nursemate.pages.dev',
  'https://taegyeong06.github.io'
];
const MAX_DATA_URL_LEN = 2600000; /* 약 1.9MB 이미지 (1024px JPEG 압축본은 통상 0.2~0.6MB) */
const DAILY_LIMIT = 15;
const MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash'];
const TIMEOUT_MS = 28000;

/* IP별 일일 사용량(아이솔레이트 메모리) */
const DAILY = new Map();

function kstDay() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}
function dayBucket(ip) {
  const day = kstDay();
  let b = DAILY.get(ip);
  if (!b || b.day !== day) { b = { day, used: 0 }; DAILY.set(ip, b); }
  if (DAILY.size > 8000) { for (const k of DAILY.keys()) { DAILY.delete(k); if (DAILY.size <= 6000) break; } }
  return b;
}

function corsHeaders(origin) {
  const ok = origin && (ALLOWED_ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  const h = { 'Cache-Control': 'no-store' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Vary'] = 'Origin';
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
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

const PROMPT = [
  '너는 한국 의약품 낱알 식별 보조 AI다. 사진에 보이는 알약(정제 또는 캡슐) 1~2개의 관찰 특징을 읽고, 한국에서 유통되는 의약품 후보를 제시해라.',
  '규칙:',
  '1) 사진에서 실제로 보이는 것만 적어라. 보이지 않으면 "unknown" 또는 빈 문자열로 두고 추측하지 마라.',
  '2) color는 white/yellow/orange/pink/red/green/blue/brown/purple/gray/other/unknown 중 하나.',
  '3) shape는 round/oval/oblong/capsule/octagon/square/other/unknown 중 하나(Square=사각형).',
  '4) score는 분할선 상태: none(없음)/single(일자)/cross(십자·X자)/unknown.',
  '5) imprintFront·imprintBack에는 알약 앞·뒷면에 새겨진 문자·숫자·기호를 최대한 그대로 옮겨 적어라(예: "TYLENOL", "500", "VLE", "NV 5"). 각인·문양이 없어 보이면 빈 문자열.',
  '6) candidates에는 사진의 특징·각인과 일치할 가능성이 높은 한국 제품명(예: "타이레놀정 500mg")과 성분명을 최대 4개, confidence(0~1)와 근거(reason)와 함께 confidence 내림차순으로 제시해라. 확실하지 않으면 confidence를 낮게 두고 무리하게 단정하지 마라.',
  '7) 알약이 아닌 사진이거나 너무 흐리거나 여러 개가 뒤섞여 식별이 어려우면 isPill=false 로 두고 message에 이유를 적어라.',
  '8) description에는 관찰된 크기·비율·제형(필름코팅/당의/연질캡슐 등)·특징을 한국어 1~2문장으로 요약해라.',
  '반드시 지정된 JSON 스키마로만 답하라.'
].join('\n');

const SCHEMA = {
  type: 'object',
  properties: {
    isPill: { type: 'boolean' },
    message: { type: 'string' },
    observed: {
      type: 'object',
      properties: {
        color: { type: 'string', enum: ['white', 'yellow', 'orange', 'pink', 'red', 'green', 'blue', 'brown', 'purple', 'gray', 'other', 'unknown'] },
        colorNote: { type: 'string' },
        shape: { type: 'string', enum: ['round', 'oval', 'oblong', 'capsule', 'octagon', 'square', 'other', 'unknown'] },
        shapeNote: { type: 'string' },
        score: { type: 'string', enum: ['none', 'single', 'cross', 'unknown'] },
        imprintFront: { type: 'string' },
        imprintBack: { type: 'string' },
        imprints: { type: 'array', items: { type: 'string' } },
        description: { type: 'string' }
      },
      required: ['color', 'shape', 'score', 'imprintFront', 'imprintBack', 'description']
    },
    candidates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          ingredient: { type: 'string' },
          confidence: { type: 'number' },
          reason: { type: 'string' }
        },
        required: ['name', 'ingredient', 'confidence', 'reason']
      }
    }
  },
  required: ['isPill', 'observed', 'candidates']
};

function parseDataUrl(image) {
  const s = String(image == null ? '' : image).trim();
  if (s.length > MAX_DATA_URL_LEN) return { error: '사진이 너무 커요. 더 작은 사진으로 다시 시도해 주세요.', code: 'TOO_LARGE' };
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i.exec(s);
  if (!m) return { error: 'JPEG·PNG·WEBP 이미지 형식만 판독할 수 있어요.', code: 'BAD_IMAGE' };
  const mime = m[1].toLowerCase() === 'jpg' ? 'image/jpeg' : ('image/' + m[1].toLowerCase());
  const b64 = m[2].replace(/\s+/g, '');
  if (b64.length < 100) return { error: '사진 데이터가 비어 있어요.', code: 'BAD_IMAGE' };
  return { mime, b64 };
}

async function callGemini(apiKey, model, mime, b64) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, TIMEOUT_MS);
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            { inline_data: { mime_type: mime, data: b64 } },
            { text: PROMPT }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 1400,
          responseMimeType: 'application/json',
          responseSchema: SCHEMA
        }
      }),
      signal: ctrl.signal
    });
    const text = await r.text();
    let data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    return { status: r.status, data, raw: text };
  } finally {
    clearTimeout(timer);
  }
}

function extractJson(data) {
  try {
    const cand = data && data.candidates && data.candidates[0];
    const parts = (cand && cand.content && cand.content.parts) || [];
    for (const p of parts) {
      if (p && typeof p.text === 'string' && p.text.trim()) {
        const txt = p.text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
        return JSON.parse(txt);
      }
    }
  } catch (e) {}
  return null;
}

function clip(v, n) { return String(v == null ? '' : v).slice(0, n || 200).trim(); }
function safeConf(v) { const n = Number(v); return isFinite(n) ? Math.max(0, Math.min(1, n > 1 ? n / 100 : n)) : 0; }

function normalizeResult(parsed, model) {
  const obs = (parsed && parsed.observed) || {};
  const allowedColors = ['white', 'yellow', 'orange', 'pink', 'red', 'green', 'blue', 'brown', 'purple', 'gray', 'other', 'unknown'];
  const allowedShapes = ['round', 'oval', 'oblong', 'capsule', 'octagon', 'square', 'other', 'unknown'];
  const allowedScores = ['none', 'single', 'cross', 'unknown'];
  const color = allowedColors.includes(obs.color) ? obs.color : 'unknown';
  const shape = allowedShapes.includes(obs.shape) ? obs.shape : 'unknown';
  const score = allowedScores.includes(obs.score) ? obs.score : 'unknown';
  const imprints = Array.isArray(obs.imprints) ? obs.imprints.map((x) => clip(x, 40)).filter(Boolean).slice(0, 6) : [];
  const candidates = (Array.isArray(parsed && parsed.candidates) ? parsed.candidates : [])
    .map((c) => ({
      name: clip(c && c.name, 80),
      ingredient: clip(c && c.ingredient, 120),
      confidence: safeConf(c && c.confidence),
      reason: clip(c && c.reason, 160)
    }))
    .filter((c) => c.name || c.ingredient)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 4);
  return {
    isPill: !(parsed && parsed.isPill === false),
    message: clip(parsed && parsed.message, 240),
    observed: {
      color, colorNote: clip(obs.colorNote, 60),
      shape, shapeNote: clip(obs.shapeNote, 60),
      score,
      imprintFront: clip(obs.imprintFront, 60),
      imprintBack: clip(obs.imprintBack, 60),
      imprints,
      description: clip(obs.description, 400)
    },
    candidates,
    model
  };
}


/* ── 2단계: 판독된 각인·후보를 식약처 의약품안전나라에서 실제 허가 의약품으로 조회 ── */
function collectImprintTokens(out) {
  const obs = (out && out.observed) || {};
  const raw = [];
  [obs.imprintFront, obs.imprintBack].concat(obs.imprints || []).forEach((x) => {
    String(x == null ? '' : x).split(/[\s\/|,;·]+/).forEach((t) => raw.push(t));
  });
  const seen = {};
  const out2 = [];
  raw.forEach((t) => {
    const n = normImprintToken(t);
    if (n.length < 2 || seen[n]) return;
    if (/^(분할선|마크|없음|UNKNOWN|NONE)$/.test(n)) return;
    seen[n] = 1; out2.push(String(t).trim());
  });
  out2.sort((a, b) => normImprintToken(b).length - normImprintToken(a).length);
  return out2.slice(0, 4);
}
function coreProductName(s) {
  return String(s || '').toLowerCase().replace(/\(.*?\)/g, '')
    .replace(/\d+(\.\d+)?\s*(mg|mcg|밀리그램|밀리그람|마이크로그램|마이크로그람|그램|그람|iu|ml)/gi, '')
    .replace(/[^0-9a-z가-힣]/g, '');
}

async function mfdsIdentifyLookup(out) {
  const tokens = collectImprintTokens(out);
  let items = [];
  let total = 0, usedQ = '', usedKind = '';
  for (const tok of tokens) {
    const n = normImprintToken(tok);
    if (n.length < 2) continue;
    const res = await searchMfds({ q: tok, mode: 'imprint' });
    if (res.ok && res.items && res.items.length) {
      items = rankByTokens(res.items, tokens, 6);
      total = res.total; usedQ = tok; usedKind = 'imprint';
      break;
    }
  }
  if (!items.length) {
    const cands = (out && Array.isArray(out.candidates)) ? out.candidates.slice(0, 2) : [];
    for (const c of cands) {
      let nm = String((c && c.name) || '').replace(/\(.*?\)/g, '').replace(/\d+(\.\d+)?\s*(mg|mcg|밀리그램|밀리그람|마이크로그램)/gi, '').replace(/\s+/g, ' ').trim();
      if (nm.length < 2) continue;
      const res = await searchMfds({ q: nm, mode: 'name' });
      if (res.ok && res.items && res.items.length) {
        items = res.items.slice(0, 4); total = res.total; usedQ = nm; usedKind = 'name';
        break;
      }
    }
  }
  items = items.slice(0, 5).map((it) => Object.assign({ matchScore: it.matchScore || 0 }, it));
  if (items.length) items = await enrichMfdsItems(items, 2);
  else items = [];
  items = items.map((it) => Object.assign({
    ingredient: it.ingredient || ingredientFromName(it.name),
    url: it.url || itemDetailUrl(it.itemSeq),
    effect: it.effect || '', usage: it.usage || '', caution: it.caution || ''
  }, it));
  /* 식약처 목록의 짧은 제품명에 성분 표기가 없으면, AI가 같은 제품으로 지목한 후보의 성분을 참고용으로 붙임(ingredientSource:'ai') */
  const candsForIng = (out && Array.isArray(out.candidates)) ? out.candidates : [];
  if (candsForIng.length) {
    items = items.map((it) => {
      if (it.ingredient) return it;
      const on = coreProductName(it.name);
      for (const c of candsForIng) {
        const cn = coreProductName(c && c.name);
        if (cn.length >= 3 && on.length >= 3 && (on.indexOf(cn) !== -1 || cn.indexOf(on) !== -1) && c && c.ingredient) {
          return Object.assign({}, it, { ingredient: String(c.ingredient), ingredientSource: 'ai' });
        }
      }
      return it;
    });
  }
  return {
    source: 'mfds',
    sourceName: '식품의약품안전처 의약품안전나라 의약품식별표시검색',
    query: usedQ, queryKind: usedKind, total,
    sourceUrl: identitySearchUrl(usedQ || tokens[0] || '', usedKind || 'imprint'),
    tokens,
    items
  };
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const origin = request.headers.get('Origin') || '';
  const ip = (request.headers.get('CF-Connecting-IP') || '0.0.0.0').trim();

  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: '요청 형식이 올바르지 않아요.' }, 400, origin); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: '요청 형식이 올바르지 않아요.' }, 400, origin);

  const parsedImg = parseDataUrl(body.image);
  if (parsedImg.error) return json({ ok: false, code: parsedImg.code, error: parsedImg.error }, parsedImg.code === 'TOO_LARGE' ? 413 : 400, origin);

  const apiKey = env && env.GEMINI_API_KEY ? String(env.GEMINI_API_KEY).trim() : '';
  if (!apiKey) {
    return json({ ok: false, code: 'NO_KEY', error: 'AI 알약 판독 설정이 아직 완료되지 않았어요. 잠시 후 다시 시도해 주세요.' }, 503, origin);
  }

  const limit = Math.max(1, parseInt((env && env.PILL_AI_DAILY_LIMIT) || '', 10) || DAILY_LIMIT);
  const bucket = dayBucket(ip);
  if (bucket.used >= limit) {
    return json({ ok: false, code: 'DAILY_LIMIT', error: '오늘 AI 알약 판독 사용 한도(' + limit + '회)를 모두 썼어요. 내일 다시 이용하거나 아래 공식 낱알검색을 이용해 주세요.', rate: { limit, used: bucket.used, remaining: 0 } }, 429, origin);
  }
  bucket.used += 1;

  const preferred = (env && env.GEMINI_MODEL ? String(env.GEMINI_MODEL).trim() : '');
  const modelList = preferred ? [preferred].concat(MODELS.filter((m) => m !== preferred)) : MODELS;

  let lastErr = null;
  for (const model of modelList) {
    let res;
    try {
      res = await callGemini(apiKey, model, parsedImg.mime, parsedImg.b64);
    } catch (e) {
      lastErr = { status: 0, err: e };
      continue; /* 타임아웃·네트워크 오류는 다음 모델로 폴백 시도 */
    }
    if (res.status === 404) { lastErr = { status: 404 }; continue; } /* 해당 모델 미제공 → 폴백 */
    if (res.status === 429) {
      return json({ ok: false, code: 'GEMINI_RATE', error: 'AI 판독 요청이 잠시 몰렸어요. 1분 정도 뒤 다시 시도해 주세요.', rate: { limit, used: bucket.used, remaining: Math.max(0, limit - bucket.used) } }, 429, origin);
    }
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return json({ ok: false, code: 'GEMINI_AUTH', error: 'AI 판독 서비스 인증에 문제가 있어요. 잠시 후 다시 시도해 주세요.' }, 502, origin);
    }
    if (res.status < 200 || res.status >= 300) {
      lastErr = { status: res.status };
      continue;
    }
    const parsed = extractJson(res.data);
    if (!parsed) {
      lastErr = { status: 'BAD_JSON' };
      continue;
    }
    const out = normalizeResult(parsed, model);
    let official = { source: 'mfds', items: [], query: '', queryKind: '', total: 0, tokens: [] };
    if (!(env && String(env.PILL_MFDS_DISABLE || '') === '1')) {
      try { official = await mfdsIdentifyLookup(out); }
      catch (e) { official = { source: 'mfds', items: [], query: '', queryKind: '', total: 0, tokens: [], error: 'MFDS_FAIL' }; }
    }
    return json(Object.assign({ ok: true }, out, { official }, { rate: { limit, used: bucket.used, remaining: Math.max(0, limit - bucket.used) } }), 200, origin);
  }

  void lastErr;
  return json({ ok: false, code: 'GEMINI_FAIL', error: 'AI 판독에 실패했어요. 잠시 후 다시 시도해 주세요.' }, 502, origin);
}
