/* Rnloom v2.5.1 — 병원 채용공고 알림 워커 (Cloudflare Pages Function: POST /api/jobs-notify)
   호출자: GitHub Actions(.github/workflows/jobs-cron.yml) — 공고 수집 직후 1회 POST.
   동작:
     1) Supabase RPC job_alert_worker_ingest 로 공유 토큰 검증 + 공고 피드(job_feed_items) 반영 +
        스냅샷 해시 비교(같은 해시면 fresh=false → 아무것도 안 함, 중복 발송 방지) +
        알림 대상(동의 job_alarm_consented · 켜짐 job_alarm_enabled · 이메일 인증 회원) 조회.
     2) 새 공고(newItems)가 있고 알림 대상이 있으면 관심 지역이 겹치는 회원에게 Brevo 트랜잭션 메일 발송.
   필요한 Cloudflare 환경변수: BREVO_API_KEY, CONTACT_FROM_EMAIL (contact.js 와 동일한 값 재사용) */
const SUPABASE_URL = 'https://neruqmiadrzlacgfhnhj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GQztSXpmge0mDgb9KAdrIw_QF3fqJU-';
const REGION_LABELS = {
  all: '전체 지역', seoul: '서울', gyeonggi: '경기', incheon: '인천', busan: '부산', daegu: '대구',
  daejeon: '대전', sejong: '세종', gwangju: '광주', ulsan: '울산', gangwon: '강원', chungbuk: '충북',
  chungnam: '충남', jeonbuk: '전북', jeonnam: '전남', gyeongbuk: '경북', gyeongnam: '경남', jeju: '제주'
};

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function clip(s, n) { return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim().slice(0, n || 200); }
function regionText(regions) {
  const arr = Array.isArray(regions) ? regions : [];
  if (!arr.length) return '전체 지역';
  return arr.slice(0, 4).map(r => REGION_LABELS[r] || r).join(' · ') + (arr.length > 4 ? ' 외' : '');
}
function ddayText(deadline) {
  try {
    const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    const a = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
    const b = Date.UTC(+deadline.slice(0, 4), +deadline.slice(5, 7) - 1, +deadline.slice(8, 10));
    const d = Math.round((b - a) / 86400000);
    return d === 0 ? 'D-Day' : (d > 0 ? 'D-' + d : '마감');
  } catch (e) { return ''; }
}

function buildEmail(jobs) {
  const n = jobs.length;
  const subject = '[Rnloom] 관심 지역 새 병원 공고 ' + n + '건이 올라왔어요';
  const rows = jobs.map(j => {
    const regions = regionText(j.regions);
    const dd = ddayText(j.deadline || '');
    const meta = [regions, j.employment || '', (j.tags || []).indexOf('lpn') !== -1 && (j.tags || []).indexOf('rn') === -1 ? '간호조무사' : '간호사'].filter(Boolean).join(' · ');
    return '<div style="border:1px solid #E5E8EF;border-radius:14px;padding:14px 16px;margin:0 0 10px;background:#FBFCFF">' +
      '<div style="font-size:12px;color:#5A6B8C;font-weight:700;margin:0 0 4px">' + esc(j.hospital || '') + '</div>' +
      '<div style="font-size:15px;font-weight:800;color:#0F1E3A;line-height:1.45;margin:0 0 6px">' + esc(j.title || '') + '</div>' +
      '<div style="font-size:12.5px;color:#4B5B78;margin:0 0 10px">' + esc(meta) + (dd ? ' · <b>' + esc(dd) + '</b>' : '') + '</div>' +
      '<a href="' + esc(j.applyUrl || j.url || 'https://rnloom.pages.dev/#/jobs') + '" style="display:inline-block;background:#0F1E3A;color:#fff;text-decoration:none;font-size:13px;font-weight:700;padding:8px 14px;border-radius:10px">지원하기 ↗</a>' +
      '</div>';
  }).join('');
  const htmlContent = '<div style="font-family:Pretendard,\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif;max-width:560px;margin:0 auto;padding:8px 4px;color:#191F28">' +
    '<div style="font-size:12px;letter-spacing:.08em;color:#2C4CA3;font-weight:800;margin:0 0 6px">RNLOOM · 병원 채용공고 알림</div>' +
    '<h2 style="font-size:19px;margin:0 0 6px;color:#0F1E3A">관심 지역에 새 공고 ' + n + '건이 올라왔어요</h2>' +
    '<p style="font-size:13px;color:#6B7A99;margin:0 0 16px">출처: 재정경제부 알리오(ALIO) 공공기관 채용정보 · 공공병원·국립대병원·보훈병원·적십자병원 등</p>' +
    rows +
    '<div style="margin:18px 0 8px"><a href="https://rnloom.pages.dev/#/jobs" style="display:block;text-align:center;background:#EEF3FF;color:#2C4CA3;text-decoration:none;font-size:14px;font-weight:800;padding:12px;border-radius:12px">Rnloom에서 전체 공고 보기 →</a></div>' +
    '<p style="font-size:11.5px;color:#8B97AE;line-height:1.6;margin:14px 0 0">이 메일은 Rnloom에서 관심 지역 병원 채용공고 알림 수신에 동의하고 알람을 켠 회원에게 발송됩니다.<br>알림을 끄려면 사이트 설정(⚙) 또는 병원 채용공고 페이지의 알람 설정에서 언제든 끌 수 있어요.</p>' +
    '</div>';
  const textContent = 'Rnloom — 관심 지역 새 병원 공고 ' + n + '건\n\n' +
    jobs.map(j => '- [' + j.hospital + '] ' + j.title + ' (' + regionText(j.regions) + ', ' + (j.deadline || '') + ')\n  지원: ' + (j.applyUrl || j.url || '')).join('\n\n') +
    '\n\n전체 보기: https://rnloom.pages.dev/#/jobs\n알림을 끄려면 사이트 설정(⚙) 또는 병원 채용공고 페이지의 알람 설정에서 끌 수 있어요.';
  return { subject, htmlContent, textContent };
}

async function sendMail(env, toEmail, mail) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Rnloom 병원 공고 알림', email: env.CONTACT_FROM_EMAIL },
      to: [{ email: toEmail }],
      subject: mail.subject,
      textContent: mail.textContent,
      htmlContent: mail.htmlContent
    })
  });
  return r.ok;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
}

const MAX_BODY_BYTES = 1024 * 1024; /* v2.60.1 — 요청 본문 1MB 상한 */

export async function onRequestPost(context) {
  const { request, env } = context;
  /* v2.60.1 — 본문 크기 상한 가드(1MB 초과 시 413) */
  const declLen = parseInt(request.headers.get('content-length') || '', 10);
  if (isFinite(declLen) && declLen > MAX_BODY_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413);
  let raw = '';
  try { raw = await request.text(); } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413);
  let body;
  try { body = raw ? JSON.parse(raw) : null; } catch (e) { return json({ ok: false, error: 'bad_json' }, 400); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'bad_json' }, 400);
  const token = String(body.token || '');
  if (!token) return json({ ok: false, error: 'token_required' }, 401);
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length > 400) return json({ ok: false, error: 'too_many_items' }, 400);

  /* 피드에 저장할 최소 필드만 정제 */
  const items = rawItems.map(it => ({
    id: clip(it && it.id, 60),
    title: clip(it && it.title, 200),
    hospital: clip(it && it.hospital, 80),
    org: clip(it && it.org, 80),
    regions: Array.isArray(it && it.regions) ? it.regions.slice(0, 20).map(x => clip(x, 20)) : [],
    category: clip(it && it.category, 10),
    tags: Array.isArray(it && it.tags) ? it.tags.slice(0, 8).map(x => clip(x, 12)) : [],
    employment: clip(it && it.employment, 30),
    deadline: clip(it && it.deadline, 10),
    url: clip(it && it.url, 400),
    applyUrl: clip(it && it.applyUrl, 400)
  })).filter(x => x.id);

  let r, ingest = null;
  try {
    r = await fetch(SUPABASE_URL + '/rest/v1/rpc/job_alert_worker_ingest', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_items: items, p_hash: clip(body.hash, 64) })
    });
  } catch (e) { return json({ ok: false, error: 'ingest_unreachable' }, 502); }
  const txt = await r.text();
  try { ingest = txt ? JSON.parse(txt) : null; } catch (e) { ingest = null; }
  if (!r.ok) {
    if (r.status === 401 || r.status === 403) return json({ ok: false, error: 'forbidden' }, 403);
    return json({ ok: false, error: 'ingest_failed', detail: clip(txt, 160) }, 502);
  }
  if (!ingest || ingest.ok !== true) return json({ ok: false, error: 'ingest_failed' }, 502);

  const subscribers = Array.isArray(ingest.subscribers) ? ingest.subscribers : [];
  const news = (Array.isArray(body.newItems) ? body.newItems : []).slice(0, 30).map(it => ({
    id: clip(it && it.id, 60),
    title: clip(it && it.title, 200),
    hospital: clip(it && it.hospital, 80),
    regions: Array.isArray(it && it.regions) ? it.regions.slice(0, 20) : [],
    tags: Array.isArray(it && it.tags) ? it.tags.slice(0, 8) : [],
    employment: clip(it && it.employment, 30),
    deadline: clip(it && it.deadline, 10),
    url: clip(it && it.url, 400),
    applyUrl: clip(it && it.applyUrl, 400)
  })).filter(x => x.id);

  const out = { ok: true, fresh: !!ingest.fresh, total: items.length, subscribers: subscribers.length, newItems: news.length, matched: 0, sent: 0, errors: 0, mail: 'skipped' };
  if (!ingest.fresh || !news.length || !subscribers.length) return json(out);

  if (!env || !env.BREVO_API_KEY || !env.CONTACT_FROM_EMAIL) {
    out.mail = 'mail_not_configured';
    return json(out);
  }

  out.mail = 'ok';
  for (const sub of subscribers) {
    if (!sub || typeof sub.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(sub.email)) continue;
    const regs = Array.isArray(sub.regions) ? sub.regions : [];
    const wantsAll = !regs.length || regs.indexOf('all') !== -1;
    const mine = news.filter(j => wantsAll || (Array.isArray(j.regions) && j.regions.some(x => regs.indexOf(x) !== -1)));
    if (!mine.length) continue;
    out.matched++;
    try {
      const ok = await sendMail(env, sub.email, buildEmail(mine.slice(0, 12)));
      if (ok) out.sent++; else out.errors++;
    } catch (e) { out.errors++; }
    if (out.sent + out.errors >= 80) break; /* 안전 상한 */
  }
  return json(out);
}
