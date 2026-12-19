/* Rnloom — 비즈니스 · 제휴 문의 발송 (Cloudflare Pages Function: POST /api/contact)
   - 수신 이메일·발신 이메일·API 키는 모두 Cloudflare Pages 서버 환경변수에만 있으며, 프론트엔드에는 노출되지 않습니다.
   - 필수 환경변수: BREVO_API_KEY(Secret), CONTACT_TO_EMAIL(수신), CONTACT_FROM_EMAIL(Brevo 인증 발신 이메일)
   - Brevo Transactional Email API(v3)로 발송하며 Reply-To는 이용자가 입력한 회신 이메일입니다.
   - 입력 길이·이메일 형식·금칙어(정규화 우회 포함)·허니팟·간단한 IP 레이트 리밋을 검사합니다. */
const ALLOWED_ORIGINS = [
  'https://rnloom.pages.dev',
  'https://nursemate.pages.dev',
  'https://taegyeong06.github.io'
];

/* 금칙어(profanity.js 5개 분류와 동일 — 서버 전용) */
const BANNED_WORDS = [
  'http',
  'https',
  'www',
  '카톡',
  '카카오톡',
  '텔레그램',
  '텔레',
  '오픈채팅',
  '오픈톡',
  '아르바이트',
  '알바',
  '대출',
  '토토',
  '카지노',
  '바카라',
  '먹튀',
  '도박',
  '성인사이트',
  '무료체험',
  '리딩방',
  '주식리딩',
  '부업',
  '재택근무',
  '수익금',
  '고수익',
  '바로가기',
  '링크',
  '문의주세요',
  '연락주세요',
  '가입코드',
  '추천코드',
  '야동',
  '포르노',
  '섹스',
  '자위',
  '오르가즘',
  '성인방송',
  '조건만남',
  '원조교제',
  '몸캠',
  '애널',
  '펠라',
  '사까시',
  '딸딸이',
  '야사',
  '성인용품',
  '야한거',
  '야짤',
  '한남충',
  '한남',
  '김치녀',
  '김치남',
  '틀딱',
  '급식충',
  '맘충',
  '홍어',
  '메갈',
  '워마드',
  '남혐',
  '여혐',
  '장애인새끼',
  '정신병자',
  '불구자',
  '짱깨',
  '조센징',
  '흑형',
  '전라디언',
  '경상디언',
  '시발',
  '씨발',
  '씨팔',
  '시팔',
  'ㅅㅂ',
  'ㅆㅂ',
  '병신',
  'ㅂㅅ',
  '좆',
  '존나',
  '졸라',
  '개새끼',
  '개씹',
  '씹새',
  '씹년',
  '염병',
  '지랄',
  '니미',
  '미친놈',
  '미친년',
  '새끼야',
  '꺼져',
  '뒤져',
  '디질',
  'ㅈㄴ',
  'ㅈ같',
  '창녀',
  '걸레',
  '고아새끼',
  '애미',
  '애비없',
  '느금',
  '닝겐',
  '개같',
  '개년',
  '개놈',
  '썅',
  '뻑큐',
  '운영자',
  '운영진',
  '관리자',
  '고객센터',
  '공식계정',
  '공식운영',
  '담당자',
  '이벤트당첨',
  '당첨안내',
  '국시원',
  '평가원',
  '간호협회',
  '피클운영',
  '멘토선생',
  '병원장',
  '원장님',
  '교수님',
  '선생님',
  '공지사항',
  '긴급공지'
];
const BANNED_SET = (() => {
  const norm = s => String(s).toLowerCase().replace(/[\s._\-*·~^|/\\+',]/g, '');
  return BANNED_WORDS.map(norm).filter(Boolean);
})();
const URL_RE = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|kr|io|me|ly|gg|xyz|shop|site|top|dev|app)(\W|$))/i;
const PHONE_RE = /01[016789][^0-9]{0,2}[0-9]{3,4}[^0-9]{0,2}[0-9]{4}/;

function normalize(text) {
  return String(text == null ? '' : text).toLowerCase()
    .replace(/[\s._\-*·~^|/\\+',]/g, '')
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
}
function squeeze(text) {
  return String(text == null ? '' : text).toLowerCase().replace(/[^0-9a-z가-힣]+/g, '');
}
function checkBanned(text) {
  const raw = String(text == null ? '' : text);
  if (URL_RE.test(raw)) return '링크·주소는 문의 내용에 입력할 수 없어요. (스팸 · URL · 연락처)';
  if (PHONE_RE.test(raw)) return '전화번호 같은 연락처는 입력할 수 없어요. (스팸 · URL · 연락처)';
  const n = normalize(raw), sq = squeeze(raw);
  for (const w of BANNED_SET) {
    if (w && (n.includes(w) || (w.length >= 2 && sq.includes(w)))) {
      return '사용할 수 없는 표현이 포함되어 있어요. 다른 표현으로 다시 작성해 주세요.';
    }
  }
  return '';
}

/* 간단한 IP 레이트 리밋(아이솔레이트 메모리 기준): 10분에 3건 */
const RATE = new Map();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 3;
function rateLimited(ip) {
  const now = Date.now();
  const arr = (RATE.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  if (arr.length >= RATE_MAX) { RATE.set(ip, arr); return true; }
  arr.push(now); RATE.set(ip, arr);
  if (RATE.size > 5000) { for (const k of RATE.keys()) { RATE.delete(k); if (RATE.size <= 4000) break; } }
  return false;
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
function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export async function onRequestOptions(context) {
  const origin = context.request.headers.get('Origin') || '';
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const origin = request.headers.get('Origin') || '';
  const ip = (request.headers.get('CF-Connecting-IP') || '0.0.0.0').trim();

  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: '요청 형식이 올바르지 않아요.' }, 400, origin); }
  if (!body || typeof body !== 'object') return json({ ok: false, error: '요청 형식이 올바르지 않아요.' }, 400, origin);

  /* 허니팟(봇 차단) — 채워져 있으면 조용히 성공 처리 */
  if (body.website) return json({ ok: true, sent: true }, 200, origin);

  const title = String(body.title == null ? '' : body.title).trim();
  const email = String(body.email == null ? '' : body.email).trim();
  const message = String(body.message == null ? '' : body.message).trim();

  if (title.length < 2 || title.length > 100) return json({ ok: false, error: '문의 제목은 2~100자로 입력해 주세요.' }, 400, origin);
  if (message.length < 2 || message.length > 3000) return json({ ok: false, error: '문의 내용은 2~3000자로 입력해 주세요.' }, 400, origin);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: '회신받을 이메일 형식을 확인해 주세요.' }, 400, origin);
  const banned = checkBanned(title + ' ' + message);
  if (banned) return json({ ok: false, error: banned }, 400, origin);

  if (rateLimited(ip)) return json({ ok: false, error: '문의가 너무 많아요. 잠시 후 다시 시도해 주세요.' }, 429, origin);

  const apiKey = env.BREVO_API_KEY;
  const toEmail = env.CONTACT_TO_EMAIL || '';
  const fromEmail = env.CONTACT_FROM_EMAIL || '';
  if (!apiKey || !toEmail || !fromEmail) {
    return json({ ok: false, error: '문의 발송 설정이 아직 완료되지 않았어요. 잠시 후 다시 시도해 주세요.' }, 503, origin);
  }

  const nowKst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
  const subject = '[Rnloom 문의] ' + title.replace(/[\r\n]+/g, ' ');
  const textContent = [
    'Rnloom 비즈니스 · 제휴 문의가 도착했어요.',
    '',
    '제목: ' + title,
    '회신 이메일: ' + email,
    '접수 시각(KST): ' + nowKst,
    '',
    '--- 문의 내용 ---',
    message,
    '-----------------'
  ].join('\n');
  const htmlContent = '<div style="font-family:Pretendard,Apple SD Gothic Neo,Malgun Gothic,sans-serif;font-size:14px;line-height:1.65;color:#191F28">' +
    '<h2 style="font-size:17px;margin:0 0 10px">Rnloom 비즈니스 · 제휴 문의</h2>' +
    '<p style="margin:0 0 4px"><b>제목</b> ' + escHtml(title) + '</p>' +
    '<p style="margin:0 0 4px"><b>회신 이메일</b> ' + escHtml(email) + '</p>' +
    '<p style="margin:0 0 12px"><b>접수 시각(KST)</b> ' + escHtml(nowKst) + '</p>' +
    '<div style="padding:12px 14px;border-radius:12px;background:#F2F4F6;white-space:pre-wrap;word-break:break-word">' + escHtml(message) + '</div>' +
    '</div>';

  const payload = {
    sender: { name: 'Rnloom 문의', email: fromEmail },
    to: [{ email: toEmail }],
    replyTo: { email: email },
    subject: subject,
    textContent: textContent,
    htmlContent: htmlContent
  };

  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!r.ok) {
      return json({ ok: false, error: '메일 발송에 실패했어요. 잠시 후 다시 시도해 주세요.' }, 502, origin);
    }
    return json({ ok: true, sent: true }, 200, origin);
  } catch (e) {
    return json({ ok: false, error: '메일 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' }, 502, origin);
  }
}
