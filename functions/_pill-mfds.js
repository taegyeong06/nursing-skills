/* Rnloom — 식품의약품안전처 의약품안전나라 '의약품식별표시검색'(CCBSB12) 서버 조회 공용 모듈
   - 외부 API 키 없이 공개 페이지를 서버에서 조회해 실제 허가 의약품(제품명·각인·모양·제조사)을 가져옵니다.
   - 상세(효능효과·용법용량·주의사항)는 식약처 공개 문서 HTML(/pbp/cmn/html/drb/{itemSeq}/{EE|UD|NB})에서 가볍게 가져옵니다.
   - Cloudflare Workers 런타임(웹 표준 fetch/TextDecoder/AbortController)만 사용합니다. */

export const MFDS_ORIGIN = 'https://nedrug.mfds.go.kr';
const LIST_URL = MFDS_ORIGIN + '/pbp/CCBSB12/getList';
const REFERER = MFDS_ORIGIN + '/pbp/CCBSB12';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export function itemDetailUrl(itemSeq) {
  return MFDS_ORIGIN + '/pbp/CCBBB01/getItemDetail?itemSeq=' + encodeURIComponent(String(itemSeq || ''));
}
export function identitySearchUrl(q, mode) {
  return MFDS_ORIGIN + '/pbp/CCBSB12?' + (mode === 'name' ? 'itemName=' : 'indictName=') + encodeURIComponent(String(q || ''));
}

function decodeEntities(s) {
  return String(s == null ? '' : s)
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'")
    .replace(/&nbsp;/g, ' ');
}
function stripTags(s) {
  return decodeEntities(String(s == null ? '' : s)
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}
function clip(s, n) { return String(s == null ? '' : s).slice(0, n || 300).trim(); }

/* 스트림을 읽다가 종료 마커를 만나면 조기 중단 (응답 대부분이 base64 납알 이미지라 절약) */
async function readUntil(res, stopMarkers, maxBytes) {
  if (!res.body || !res.body.getReader) {
    return await res.text();
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder('utf-8');
  let out = '';
  let total = 0;
  const cap = maxBytes || 3600000;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      total += chunk.value.byteLength;
      out += dec.decode(chunk.value, { stream: true });
      if (total >= cap) { try { await reader.cancel(); } catch (e) {} break; }
      let done = true;
      for (const m of stopMarkers) { if (out.indexOf(m) === -1) { done = false; break; } }
      if (done && out.indexOf('</tbody>') !== -1) { try { await reader.cancel(); } catch (e) {} break; }
    }
    out += dec.decode();
  } catch (e) {
    try { await reader.cancel(); } catch (e2) {}
  }
  return out;
}

function withTimeout(promise, ms) {
  let timer;
  const t = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('TIMEOUT')), ms); });
  return Promise.race([promise, t]).finally(() => clearTimeout(timer));
}

export function parseIdentityList(html) {
  const s = String(html || '');
  let total = 0;
  let m = /title="총\s*([0-9,]+)\s*건"/.exec(s);
  if (!m) m = /총\s*(?:<[^>]+>\s*)*([0-9,]+)\s*(?:<[^>]+>\s*)*건/.exec(s);
  if (m) total = parseInt(m[1].replace(/,/g, ''), 10) || 0;
  let totalPages = 0;
  const tp = /id="totalPages"[^>]*value="(\d+)"/.exec(s);
  if (tp) totalPages = parseInt(tp[1], 10) || 0;
  const items = [];
  const ti = s.indexOf('class="tb_list"');
  if (ti !== -1) {
    const tb = s.indexOf('<tbody>', ti);
    const te = s.indexOf('</tbody>', tb);
    if (tb !== -1) {
      const seg = s.slice(tb + 7, te !== -1 ? te : s.length);
      const trs = seg.split(/<tr[\s>]/i).slice(1);
      for (const tr0 of trs) {
        if (items.length >= 10) break;
        const tr = tr0.split(/<\/tr>/i)[0];
        const tds = [];
        const re = /<td[^>]*>([\s\S]*?)<\/td>/gi;
        let mm;
        while ((mm = re.exec(tr)) && tds.length < 8) tds.push(mm[1]);
        if (tds.length < 7) continue;
        const front = clip(stripTags(tds[2]), 40);
        const back = clip(stripTags(tds[3]), 40);
        const shape = clip(stripTags(tds[4]), 20);
        const name = clip(stripTags(tds[5]), 90);
        const maker = clip(stripTags(tds[6]), 60);
        let seq = '';
        const hm = /itemSeq=(\d+)/.exec(tds[5]);
        if (hm) seq = hm[1];
        if (!name || !seq) continue;
        items.push({ name, imprintFront: front, imprintBack: back, shape, maker, itemSeq: seq });
      }
    }
  }
  return { total, totalPages, items };
}

/* 식약처 의약품식별표시검색 조회: mode 'imprint' (각인·표시 검색) | 'name' (제품명 검색) */
export async function searchMfds(opts) {
  const o = opts || {};
  const mode = o.mode === 'name' ? 'name' : 'imprint';
  const page = Math.max(1, parseInt(o.page || '1', 10) || 1);
  const body = new URLSearchParams();
  body.set('searchDivision', 'grain');
  body.set('searchYn', 'true');
  body.set('sort', ''); body.set('sortOrder', '');
  body.set('page', String(page));
  body.set('indictName', mode === 'imprint' ? String(o.q || '') : '');
  body.set('indictNameRadio', 'including');
  body.set('itemName', mode === 'name' ? String(o.q || '') : '');
  body.set('entpName', '');
  body.set('drugShape', ''); body.set('colorClass', ''); body.set('shapeCode', '');
  body.set('lineFront', ''); body.set('lineBack', '');
  const ctrl = new AbortController();
  const timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, o.timeoutMs || 13000);
  try {
    const res = await fetch(LIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.6',
        'User-Agent': UA,
        'Referer': REFERER,
        'Origin': MFDS_ORIGIN
      },
      body: body.toString(),
      signal: ctrl.signal,
      redirect: 'follow'
    });
    if (!res.ok) return { ok: false, status: res.status, total: 0, items: [], mode, q: o.q };
    const html = await readUntil(res, ['</tbody>'], 3200000);
    const parsed = parseIdentityList(html);
    return { ok: true, status: res.status, total: parsed.total, totalPages: parsed.totalPages, items: parsed.items, mode, q: o.q };
  } catch (e) {
    return { ok: false, error: String((e && e.name) || e || 'FETCH_FAIL'), total: 0, items: [], mode, q: o.q };
  } finally {
    clearTimeout(timer);
  }
}

/* 식약처 공개 문서(효능효과 EE · 용법용량 UD · 주의사항 NB) — 작은 HTML */
export async function fetchMfdsDoc(itemSeq, docType, timeoutMs) {
  const url = MFDS_ORIGIN + '/pbp/cmn/html/drb/' + encodeURIComponent(String(itemSeq)) + '/' + encodeURIComponent(docType);
  const ctrl = new AbortController();
  const timer = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, timeoutMs || 8000);
  try {
    const res = await fetch(url, {
      headers: { 'Accept': 'text/html,*/*', 'Accept-Language': 'ko-KR,ko;q=0.9', 'User-Agent': UA, 'Referer': itemDetailUrl(itemSeq) },
      signal: ctrl.signal, redirect: 'follow'
    });
    if (!res.ok) return '';
    let text = await res.text();
    const i = text.indexOf('<body');
    if (i !== -1) text = text.slice(i);
    return stripTags(text);
  } catch (e) {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function firstSentences(text, maxLen) {
  let t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (t.length <= maxLen) return t;
  const cut = t.slice(0, maxLen);
  const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('다. '), cut.lastIndexOf('음. '));
  if (lastDot > maxLen * 0.5) return cut.slice(0, lastDot + 1).trim();
  return cut.trim() + '…';
}

export function ingredientFromName(name) {
  const m = /\(([^()]{2,60})\)/.exec(String(name || ''));
  if (!m) return '';
  return m[1].replace(/[·,ㆍ?]/g, ' ').replace(/\s+/g, ' ').trim();
}

/* 상위 결과에 효능·용법·주의사항을 병렬로 붙임 (기본 2건까지) */
export async function enrichMfdsItems(items, maxItems) {
  const arr = Array.isArray(items) ? items.slice(0) : [];
  const n = Math.min(arr.length, maxItems == null ? 2 : maxItems);
  const tasks = [];
  for (let i = 0; i < n; i++) {
    const it = arr[i];
    if (!it || !it.itemSeq) continue;
    it.ingredient = it.ingredient || ingredientFromName(it.name);
    it.url = itemDetailUrl(it.itemSeq);
    tasks.push((async () => {
      const ee = await fetchMfdsDoc(it.itemSeq, 'EE', 8000);
      it.effect = clip(firstSentences(ee, 220), 230);
      const ud = await fetchMfdsDoc(it.itemSeq, 'UD', 8000);
      it.usage = clip(firstSentences(ud, 140), 150);
      const nb = await fetchMfdsDoc(it.itemSeq, 'NB', 8500);
      it.caution = clip(firstSentences(nb, 180), 190);
    })());
  }
  if (!arr[0]) return arr;
  if (!arr[0].url) arr[0].url = itemDetailUrl(arr[0].itemSeq);
  await withTimeout(Promise.all(tasks.map((p) => p.catch(() => null))), 11000).catch(() => null);
  return arr.map((it) => Object.assign({}, it, {
    ingredient: it.ingredient || ingredientFromName(it.name),
    url: it.url || itemDetailUrl(it.itemSeq),
    effect: it.effect || '', usage: it.usage || '', caution: it.caution || ''
  }));
}

export function normImprintToken(s) {
  return String(s == null ? '' : s).toUpperCase().replace(/분할선|마크|십자|일자/g, '').replace(/[^A-Z0-9가-힣]/g, '');
}

/* 관찰된 각인 토큰과 검색 결과의 각인을 비교한 관련도 점수 */
export function imprintScore(item, tokens) {
  const front = normImprintToken(item && item.imprintFront);
  const back = normImprintToken(item && item.imprintBack);
  const sides = [front, back].filter(Boolean);
  let best = 0;
  for (const raw of tokens || []) {
    const n = normImprintToken(raw);
    if (n.length < 2) continue;
    for (const side of sides) {
      if (side === n) best = Math.max(best, 100);
      else if (n.length >= 3 && side.indexOf(n) !== -1) best = Math.max(best, 82);
      else if (side.length >= 3 && n.indexOf(side) !== -1) best = Math.max(best, 74);
      else if (n.length >= 3 && side.length >= 3 && (side.indexOf(n.slice(0, 3)) !== -1 || n.indexOf(side.slice(0, 3)) !== -1)) best = Math.max(best, 46);
    }
  }
  return best;
}

export function rankByTokens(items, tokens, limit) {
  const arr = (items || []).map((it, idx) => ({ it, sc: imprintScore(it, tokens), idx }));
  arr.sort((a, b) => b.sc - a.sc || a.idx - b.idx);
  return arr.slice(0, limit || 6).map((x) => Object.assign({ matchScore: x.sc }, x.it));
}
