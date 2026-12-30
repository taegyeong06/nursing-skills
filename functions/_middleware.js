/* Rnloom — Cloudflare Pages Functions 미들웨어 (functions/_middleware.js)
   1) 모든 요청의 CF-Connecting-IP를 Supabase banned_ips(RPC is_ip_banned)와 대조하고,
      차단된 IP이면 HTML 전체를 403 "이용이 제한된 접속입니다" 차단 페이지로 반환합니다.
   2) POST /api/record-ip : 로그인한 사용자의 JWT로 현재 접속 IP를 profiles.last_ip에 기록합니다.
   - 공개(publishable) 키만 사용하며 service_role 키는 사용하지 않습니다.
   - GitHub Pages 에서는 이 미들웨어가 없으므로 /api/record-ip 호출 실패는 클라이언트에서 조용히 무시(no-op)합니다. */

const SUPABASE_URL = 'https://neruqmiadrzlacgfhnhj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GQztSXpmge0mDgb9KAdrIw_QF3fqJU-';

function rpc(name, body, token) {
  const headers = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(SUPABASE_URL + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers,
    body: JSON.stringify(body || {})
  });
}

function blockedPage() {
  const html = '<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">' +
    '<title>이용이 제한된 접속입니다 — Rnloom</title>' +
    '<style>' +
    'html,body{height:100%;margin:0;font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}' +
    '.card{max-width:420px;width:100%;background:#111c33;border:1px solid #24365c;border-radius:22px;padding:30px 24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}' +
    '.ic{width:64px;height:64px;border-radius:20px;background:#3b1d2a;color:#ff8098;display:flex;align-items:center;justify-content:center;font-size:32px;margin:0 auto 16px}' +
    'h1{font-size:22px;margin:0 0 10px;letter-spacing:-.02em}' +
    'p{font-size:14.5px;line-height:1.65;color:#b7c4dc;margin:0 0 8px}' +
    '.small{font-size:12.5px;color:#7d8db0}' +
    'a{color:#5eead4;text-decoration:none}' +
    '</style></head><body>' +
    '<main class="card" role="alert">' +
    '<div class="ic" aria-hidden="true">🚫</div>' +
    '<h1>이용이 제한된 접속입니다</h1>' +
    '<p>이 접속 환경은 Rnloom 운영 정책 위반으로 <b>접속이 차단</b>되었습니다.</p>' +
    '<p>차단에 이의가 있으면 운영진에게 문의해 주세요.</p>' +
    '<p class="small">Rnloom — Nursing Skills &amp; OSCE Studio · <a href="https://rnloom.pages.dev/" rel="noopener">rnloom.pages.dev</a></p>' +
    '</main></body></html>';
  return new Response(html, {
    status: 403,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  const ip = (request.headers.get('CF-Connecting-IP') || '').trim();

  /* 0) 내부 운영 파일(워크플로·수집 스크립트)은 공개 서빙하지 않는다 (v2.60.1) */
  if (url.pathname.indexOf('/scripts/') === 0 || url.pathname.indexOf('/.github/') === 0) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
    });
  }

  /* 1) 로그인 사용자 접속 IP 기록 엔드포인트 */
  if (url.pathname === '/api/record-ip') {
    if (request.method !== 'POST') return json({ ok: false, error: 'method not allowed' }, 405);
    const auth = request.headers.get('Authorization') || '';
    const token = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
    if (!token) return json({ ok: false, error: 'authorization required' }, 401);
    if (!ip) return json({ ok: false, error: 'ip unavailable' }, 400);
    try {
      const r = await rpc('record_my_ip', { p_ip: ip }, token);
      if (!r.ok) return json({ ok: false, error: 'record failed', status: r.status }, 502);
      return json({ ok: true, recorded: true });
    } catch (e) {
      return json({ ok: false, error: 'upstream unavailable' }, 502);
    }
  }

  /* 2) 차단 IP 검사 (실패 시 통과 — 사이트 가용성 우선) */
  if (ip) {
    try {
      const r = await rpc('is_ip_banned', { p_ip: ip });
      if (r.ok) {
        const val = await r.json();
        const banned = val === true || (val && (val.banned === true || val.is_banned === true)) || (Array.isArray(val) && val[0] === true);
        if (banned) return blockedPage();
      }
    } catch (e) { /* fail open */ }
  }

  return next();
}
