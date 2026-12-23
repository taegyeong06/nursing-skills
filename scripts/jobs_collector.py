#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rnloom v2.4.0 — 공공기관(알리오) 공식 병원 간호직 채용공고 자동 수집기

출처: 재정경제부 알리오 공공기관 채용정보시스템 (https://job.alio.go.kr) 공개 목록/상세.
      로그인·API 키 없이 공개 페이지를 서버에서 조회합니다. 사설 구인사이트는 사용하지 않습니다.
      (공공병원·국립대병원·지방의료원·보훈병원·적십자병원·일산병원·산재병원 등 공공 의료기관 공고)

실행 예:
    python3 scripts/jobs_collector.py --out jobs-data.json --run-out tmp_jobs_run.json
결과:
    jobs-data.json  — 사이트(#/jobs)와 /api/jobs 가 제공하는 스냅샷
    tmp_jobs_run.json — 워크플로 알림용: hash / changed / newIds / newItems
"""
import argparse
import concurrent.futures
import datetime
import hashlib
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

try:
    from lxml import html as LH
except Exception as e:  # pragma: no cover
    print('lxml is required: pip install lxml (' + str(e) + ')', file=sys.stderr)
    raise

BASE = 'https://job.alio.go.kr'
LIST_URL = BASE + '/recruit.do'
VIEW_URL = BASE + '/recruitview.do?idx='
SOURCE_ID = 'alio'
SOURCE_NAME = '알리오 공공기관 채용정보'
SOURCE_ORG = '재정경제부 알리오(ALIO)'
UA = 'Mozilla/5.0 (compatible; RnloomJobsBot/2.1; +https://rnloom.pages.dev)'
BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'
KST = datetime.timezone(datetime.timedelta(hours=9))

REGION_CODES = ['seoul', 'gyeonggi', 'incheon', 'busan', 'daegu', 'daejeon', 'sejong', 'gwangju', 'ulsan',
                'gangwon', 'chungbuk', 'chungnam', 'jeonbuk', 'jeonnam', 'gyeongbuk', 'gyeongnam', 'jeju']

HOSPITAL_RX = re.compile(r'병원|의료원|의료재단|적십자|혈액원|보훈|요양원|암센터|재활원|중앙의료원')
HOSPITAL_ORG_OK = re.compile(r'근로복지공단|한국보훈복지의료공단|대한적십자사|국민건강보험공단|국립중앙의료원|국립암센터|국립재활원')
NOTICE_RX = re.compile(r'합격자|발표|전형\s*안내|면접\s*전형|등록\s*안내|최종\s*합격|서류\s*전형|필기\s*전형|시험\s*안내|수험생|채용\s*결과|결과\s*안내')
RN_RX = re.compile(r'간호사|간호직|신규\s*간호|간호학|간호부|간호국|간호실|간호팀')
LPN_RX = re.compile(r'간호조무사')
NURSE_FIELD_RX = re.compile(r'간호사|간호직|간호조무사|간호학|보건의료직|간호\s*[0-9]|신규간호')
BLOCKED_HOSTS = ('alio.go.kr', 'work24.go.kr', 'hrdb.go.kr', 'gojobs.go.kr', 'matchingbank.career.co.kr',
                 'moel.go.kr', 'youthcenter.go.kr', 'alioplus.go.kr', 'publicjob.kr', 'data.go.kr', 'gosi.kr')
# 해당 공고 '하나'를 가리키는 상세/지원 URL 판별(기관 메인·목록 페이지는 제외하고 알리오 원문으로 대체)
SPECIFIC_URL_RX = re.compile(r'(idx=|bbs_no=|nttSn=|jobnoticeSn=|jobnotice|announcement|detail|view\.do|view\?|b_num=|noticeNo=|no=\d|seq=\d|sn=\d|board/view|read\.do|recruit(?:/|_|\?)\d|rec\d+)', re.I)

REGION_MAP = {
    '서울': ['seoul'], '경기': ['gyeonggi'], '인천': ['incheon'], '부산': ['busan'], '대구': ['daegu'],
    '대전': ['daejeon'], '세종': ['sejong'], '광주': ['gwangju'], '울산': ['ulsan'], '강원': ['gangwon'],
    '충북': ['chungbuk'], '충남': ['chungnam'], '전북': ['jeonbuk'], '전남': ['jeonnam'],
    '전남광주': ['gwangju', 'jeonnam'], '광주전남': ['gwangju', 'jeonnam'], '경북': ['gyeongbuk'],
    '경남': ['gyeongnam'], '제주': ['jeju'],
}


def log(*a):
    print(*a, flush=True)


def _open_with_retry(req, timeout, retries=3, backoff=(2, 5)):
    last = None
    for i in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (400, 401, 403, 404, 410):
                break
        except Exception as e:
            last = e
        if i < retries - 1:
            time.sleep(backoff[min(i, len(backoff) - 1)])
    raise last if last else RuntimeError('request failed')


def http_get(url, timeout=20, ua=BROWSER_UA, referer=None, retries=3):
    h = {'User-Agent': ua, 'Accept-Language': 'ko-KR,ko;q=0.9'}
    if referer:
        h['Referer'] = referer
    req = urllib.request.Request(url, headers=h)
    return _open_with_retry(req, timeout, retries=retries)


def http_post(url, data, timeout=30, ua=BROWSER_UA, retries=4, backoff=(3, 7, 15)):
    body = urllib.parse.urlencode(data).encode('utf-8')
    req = urllib.request.Request(url, data=body, headers={
        'User-Agent': ua, 'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': url, 'Accept-Language': 'ko-KR,ko;q=0.9'})
    return _open_with_retry(req, timeout, retries=retries, backoff=backoff)


def clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def norm_regions(text):
    t = clean(text)
    if not t:
        return []
    if '전국' in t:
        return list(REGION_CODES)
    out = []
    # 복합 표기(전남광주 등)를 먼저 처리하고, 나머지 토큰을 개별 매핑
    rest = t
    for key in ('전남광주', '광주전남'):
        if key in rest:
            for c in REGION_MAP[key]:
                if c not in out:
                    out.append(c)
            rest = rest.replace(key, ' ')
    for token in re.split(r'[\s,./·]+', rest):
        token = token.strip()
        if not token or token == '외' or token.startswith('외') or token.isdigit():
            continue
        for k in sorted(REGION_MAP, key=len, reverse=True):
            if k in token:
                for c in REGION_MAP[k]:
                    if c not in out:
                        out.append(c)
                break
    return out


def parse_ymd(s):
    """'2026.12.21' / '26.12.21' → date or None"""
    m = re.search(r'(\d{2,4})[.\-/](\d{1,2})[.\-/](\d{1,2})', str(s or ''))
    if not m:
        return None
    y = int(m.group(1))
    if y < 100:
        y += 2000
    try:
        return datetime.date(y, int(m.group(2)), int(m.group(3)))
    except Exception:
        return None


def parse_period(text):
    """'26.12.21 ~ 27.01.04' → (start_date, end_date)"""
    parts = re.split(r'\s*~\s*', clean(text))
    if not parts:
        return None, None
    s = parse_ymd(parts[0])
    e = parse_ymd(parts[1]) if len(parts) > 1 else None
    return s, e


def iso_kst(dt):
    return dt.astimezone(KST).strftime('%Y-%m-%dT%H:%M:%S+09:00')


def fetch_list(keyword='간호', days=30, max_pages=8):
    today = datetime.datetime.now(KST).date()
    s_date = (today - datetime.timedelta(days=days)).strftime('%Y.%m.%d')
    e_date = today.strftime('%Y.%m.%d')
    rows = []
    seen = set()
    for page in range(1, max_pages + 1):
        data = {'pageNo': str(page), 's_date': s_date, 'e_date': e_date, 'pageSet': '50',
                'search_type': '', 'keyword': keyword, 'order': 'REG_DATE', 'sort': 'DESC'}
        n = 0
        try:
            st, b = http_post(LIST_URL, data)
            doc = LH.fromstring(b.decode('utf-8', 'ignore'))
            for tr in doc.xpath('//tr[.//a[contains(@href,"recruitview")]]'):
                a = tr.xpath('.//a[contains(@href,"recruitview")]')[0]
                m = re.search(r'idx=(\d+)', a.get('href') or '')
                if not m:
                    continue
                idx = m.group(1)
                if idx in seen:
                    continue
                seen.add(idx)
                cells = [clean(c.text_content()) for c in tr.xpath('./td')]
                # [체크박스, 번호, 제목, 기관명, 근무지, 고용형태, 등록일, 마감일, 상태]
                off = 1 if len(cells) >= 9 else 0
                ttl = cells[1 + off] if len(cells) > 1 + off else clean(a.text_content())
                org = cells[2 + off] if len(cells) > 2 + off else ''
                loc = cells[3 + off] if len(cells) > 3 + off else ''
                emp = cells[4 + off] if len(cells) > 4 + off else ''
                reg = cells[5 + off] if len(cells) > 5 + off else ''
                dl = cells[6 + off] if len(cells) > 6 + off else ''
                status = cells[7 + off] if len(cells) > 7 + off else ''
                rows.append({'idx': idx, 'title': ttl, 'org': org, 'location': loc, 'employment': emp,
                             'posted': reg, 'deadlineText': dl, 'status': status})
                n += 1
        except Exception as e:
            if page <= 1:
                raise
            # 후속 페이지 실패: 앞 페이지까지 모은 공고는 버리지 않고 중단한다
            log(f'  WARN list page {page} failed ({str(e)[:160]}) — keeping {len(rows)} rows from pages 1~{page - 1}')
            break
        log(f'  list page {page}: {n} rows (keyword={keyword!r})')
        if n < 50:
            break
        time.sleep(0.25)
    return rows, s_date, e_date


def parse_detail(idx):
    st, b = http_get(VIEW_URL + str(idx), timeout=18, retries=2)
    doc = LH.fromstring(b.decode('utf-8', 'ignore'))
    for bad in doc.xpath('//script|//style|//noscript'):
        bad.drop_tree()
    meta = {}
    tables = doc.xpath('//table')
    if tables:
        for tr in tables[0].xpath('./tr|./thead/tr|./tbody/tr|./tfoot/tr'):
            cells = tr.xpath('./th|./td')
            for i in range(0, len(cells) - 1, 2):
                k = clean(cells[i].text_content())
                v = clean(cells[i + 1].text_content())
                if k and k not in meta:
                    meta[k] = v
    fields = []
    for tb in tables[1:]:
        trs = tb.xpath('./tr|./thead/tr|./tbody/tr|./tfoot/tr')
        if not trs:
            continue
        txt0 = clean(trs[0].text_content())
        all_txt = clean(' '.join(clean(x.text_content()) for x in trs[:3]))
        if '구분' in all_txt and '선발인원' in all_txt and txt0 and '선발인원' not in txt0:
            fields.append(txt0)
        elif any('download.json' in (a.get('href') or '') for a in tb.xpath('.//a')):
            break
    # 본문 전체 텍스트(첨부·스크립트 제외)
    body_txt = clean(doc.text_content())
    # 외부 지원 링크 추출
    ext_links = []
    for a in doc.xpath('//a[starts-with(@href,"http")]'):
        href = (a.get('href') or '').strip()
        host = urllib.parse.urlparse(href).hostname or ''
        if any(host == h or host.endswith('.' + h) for h in BLOCKED_HOSTS):
            continue
        if href in [x['url'] for x in ext_links]:
            continue
        parent_txt = clean(a.getparent().text_content()) if a.getparent() is not None else ''
        ctx = (clean(a.text_content()) + ' ' + parent_txt)[:220]
        ext_links.append({'url': href, 'ctx': ctx})
    # 지원/공고 URL 우선순위 (해당 공고를 가리키는 구체적 상세 URL만 인정)
    apply_url = ''
    for pref in ('공고 URL', '채용사이트', '입사지원', '지원서', '접수', '지원'):
        for l in ext_links:
            if pref in l['ctx'] and SPECIFIC_URL_RX.search(l['url']):
                apply_url = l['url']
                break
        if apply_url:
            break
    if not apply_url:
        for l in ext_links:
            if SPECIFIC_URL_RX.search(l['url']):
                apply_url = l['url']
                break
    return {'meta': meta, 'fields': fields, 'body': body_txt, 'apply_url': apply_url, 'ext_links': ext_links}


def verify_url(url, timeout=6):
    if not re.match(r'^https?://', url or ''):
        return False
    h = {'User-Agent': BROWSER_UA, 'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language': 'ko-KR,ko;q=0.9'}
    for method in ('GET',):
        try:
            req = urllib.request.Request(url, headers=h, method=method)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return 200 <= r.status < 400
        except urllib.error.HTTPError as e:
            if e.code in (403, 405, 429):
                # 봇 차단/메서드 제한은 실제 브라우저 접속 가능성이 있어 유효로 간주하지 않음 → 원문(ALIO)으로 대체
                return False
            return False
        except Exception:
            return False
    return False


def build_hospital(org, title):
    org = clean(org)
    title = clean(title)
    sub = ''
    bracket = False
    m = re.match(r'^\[([^\]]{2,30})\]', title)
    if m:
        sub = clean(m.group(1)); bracket = True
    if not sub:
        m2 = re.match(r'^([가-힣A-Za-z]{2,16}(?:대학교)?(?:병원|의료원|요양원|혈액원))', title)
        if m2:
            sub = m2.group(1)
    if not sub:
        return org or '공공 의료기관'
    if bracket:
        return (org + ' ' + sub).strip() if org and sub not in org else (sub or org)
    # 제목이 그 병원명으로 시작하면(예: 칠곡경북대학교병원 …) 별도 기관명 없이 병원명만 표시
    return sub


def classify(title, meta, fields, body):
    fields_txt = ' / '.join(fields)
    role_txt = fields_txt if fields_txt else title
    has_lpn = bool(LPN_RX.search(role_txt) or LPN_RX.search(title))
    # 간호사/간호직: 모집분야(없으면 제목) 기준 + 제목의 간호사/간호직
    has_rn = bool(re.search(r'간호사|간호직', role_txt)) or bool(re.search(r'간호사|간호직|신규\s*간호', title))
    # '간호학'만 있는 경우(예: 간호대학 교원)는 간호직 채용이 아니므로 제외
    if not has_rn and not has_lpn:
        # 보건의료직 6급 간호사 같은 케이스는 위에서 잡힘. '간호'만 단독으로 있는 행정/연구직은 제외
        return None
    tags = []
    if has_rn:
        tags.append('rn')
        career = clean(meta.get('채용구분', ''))
        career_new = '신입' in career
        career_exp = '경력' in career
        extra_new = bool(re.search(r'신규\s*간호사?|신입|면허\s*취득\s*예정|면허취득예정|졸업\s*예정|졸업예정|예비\s*간호사', title + ' ' + body))
        extra_exp = bool(re.search(r'경력\s*(?:간호사|1년|2년|3년|이상|필수|요)|경력자|경력\s*직', title + ' ' + body))
        if career_new or (not career_exp and not career and not extra_exp) or (extra_new and not career_exp):
            tags.append('rn_new')
        if career_exp or extra_exp or (not career_new and not career and not extra_new):
            tags.append('rn_exp')
        if 'rn_new' not in tags and 'rn_exp' not in tags:
            tags.append('rn_new')
    if has_lpn:
        tags.append('lpn')
    # 대분류(카드 배지용): rn_new > rn_exp > lpn 순
    if has_rn:
        category = 'rn'
    else:
        category = 'lpn'
    return {'tags': tags, 'category': category, 'has_rn': has_rn, 'has_lpn': has_lpn}


def build_item(row, det, today):
    idx = row['idx']
    meta = det['meta']
    title = row['title'] or clean(meta.get('공고명', ''))
    org = row['org']
    hospital = build_hospital(org, title)
    location = clean(meta.get('근무지', '') or row['location'])
    regions = norm_regions(location) or norm_regions(row['location'])
    if not regions:
        regions = []
    cls = classify(title, meta, det['fields'], det['body'])
    if not cls:
        return None
    period = meta.get('채용기간', '')
    start_d, end_d = parse_period(period)
    if not end_d:
        end_d = parse_ymd(row['deadlineText'])
    if not end_d:
        return None
    if end_d < today:
        return None
    posted = parse_ymd(meta.get('등록일', '') or row['posted'])
    employment = clean(meta.get('고용형태', '') or row['employment'])
    career = clean(meta.get('채용구분', ''))
    alio_url = VIEW_URL + str(idx)
    apply_url = det.get('apply_url') or ''
    apply_src = 'institution'
    if not apply_url:
        apply_url = alio_url
        apply_src = 'alio'
    # 모집분야 중 간호 관련 분야만 요약(카드에는 표시하지 않고 검색/데이터용)
    nurse_fields = [f for f in det['fields'] if NURSE_FIELD_RX.search(f)]
    if not nurse_fields and det['fields']:
        nurse_fields = det['fields'][:4]
    people = clean(meta.get('채용인원', ''))
    item = {
        'id': SOURCE_ID + '-' + str(idx),
        'source': SOURCE_ID,
        'sourceName': SOURCE_NAME,
        'title': title,
        'hospital': hospital,
        'org': org,
        'regions': regions,
        'location': location,
        'employment': employment,
        'career': career,
        'category': cls['category'],
        'tags': cls['tags'],
        'deadline': end_d.isoformat(),
        'startDate': start_d.isoformat() if start_d else '',
        'postedAt': posted.isoformat() if posted else '',
        'period': period or row['deadlineText'],
        'people': people,
        'fields': nurse_fields[:6],
        'url': alio_url,
        'applyUrl': apply_url,
        'applySource': apply_src,
        '_ext_candidates': [l['url'] for l in det.get('ext_links', [])][:3],
    }
    return item


def build_item_fallback(row, today):
    """상세 페이지를 일시적으로 못 받았을 때 목록 정보만으로 최소 항목 구성(정상 공고 누락 방지)."""
    title = row.get('title') or ''
    org = row.get('org') or ''
    if not title:
        return None
    meta = {'근무지': row.get('location', ''), '고용형태': row.get('employment', ''), '채용기간': '', '등록일': row.get('posted', ''), '채용구분': ''}
    cls = classify(title, meta, [], '')
    if not cls:
        return None
    end_d = parse_ymd(row.get('deadlineText'))
    if not end_d or end_d < today:
        return None
    regions = norm_regions(row.get('location', ''))
    alio_url = VIEW_URL + str(row['idx'])
    posted = parse_ymd(row.get('posted', ''))
    return {
        'id': SOURCE_ID + '-' + str(row['idx']),
        'source': SOURCE_ID, 'sourceName': SOURCE_NAME,
        'title': title, 'hospital': build_hospital(org, title), 'org': org,
        'regions': regions, 'location': row.get('location', ''),
        'employment': row.get('employment', ''), 'career': '',
        'category': cls['category'], 'tags': cls['tags'],
        'deadline': end_d.isoformat(), 'startDate': '',
        'postedAt': posted.isoformat() if posted else '',
        'period': row.get('deadlineText', ''), 'people': '',
        'fields': [title], 'url': alio_url, 'applyUrl': alio_url, 'applySource': 'alio',
    }


def load_prev_data(path):
    """기존 jobs-data.json 스냅샷을 읽는다. 파일이 없거나 읽을 수 없으면 None."""
    if not path or not os.path.exists(path):
        return None
    try:
        with open(path, encoding='utf-8') as f:
            data = json.load(f)
        if isinstance(data, dict) and isinstance(data.get('jobs'), list):
            return data
        log(f'[jobs] WARN previous {path} has unexpected shape — ignoring')
    except Exception as e:
        log(f'[jobs] WARN could not read previous {path}: {str(e)[:160]}')
    return None


def write_skipped_run(path, prev, reason):
    """수집을 건너뛰고 기존 스냅샷을 유지할 때 알림 워크플로용 실행 메타데이터를 남긴다."""
    if not path:
        return
    prev_jobs = prev.get('jobs', []) if isinstance(prev, dict) and isinstance(prev.get('jobs'), list) else []
    prev_hash = prev.get('hash', '') if isinstance(prev, dict) else ''
    prev_updated_at = prev.get('updatedAt', '') if isinstance(prev, dict) else ''
    run = {
        'hash': prev_hash,
        'changed': False,
        'prevHash': prev_hash,
        'total': len(prev_jobs),
        'newIds': [],
        'newItems': [],
        'updatedAt': prev_updated_at,
        'skippedReason': reason,
    }
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(run, f, ensure_ascii=False, indent=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='jobs-data.json')
    ap.add_argument('--run-out', default='')
    ap.add_argument('--no-verify', action='store_true')
    ap.add_argument('--debug', action='store_true')
    args = ap.parse_args()

    now = datetime.datetime.now(KST)
    today = now.date()
    log('[jobs] collect start', iso_kst(now))

    prev = load_prev_data(args.out)

    fetch_error = None
    rows = []
    try:
        rows, s_date, e_date = fetch_list('간호', days=30)
    except Exception as e:
        fetch_error = e
        log('[jobs] WARN ALIO list fetch failed after retries:', str(e)[:200])

    if not rows:
        if fetch_error is None:
            log('[jobs] WARN ALIO list fetch returned 0 rows — treating as fetch failure')
        if prev is not None:
            prev_total = len(prev.get('jobs', []))
            log(f'[jobs] WARN keeping previous {args.out} unchanged ({prev_total} jobs, hash={prev.get("hash", "")})')
            write_skipped_run(args.run_out, prev, 'fetch_failed')
            if args.run_out:
                log(f'[jobs] wrote {args.run_out}: skipped (fetch_failed), new=0')
            return 0
        log(f'[jobs] ERROR no previous {args.out} to keep — aborting')
        return 1

    log(f'[jobs] list rows (간호, {s_date}~{e_date}): {len(rows)}')

    cand = []
    for r in rows:
        blob = r['org'] + ' ' + r['title']
        if not (HOSPITAL_RX.search(blob) or HOSPITAL_ORG_OK.search(r['org'])):
            continue
        if NOTICE_RX.search(r['title']):
            continue
        if r['status'] and '진행' not in r['status']:
            continue
        dl = parse_ymd(r['deadlineText'])
        if dl and dl < today:
            continue
        cand.append(r)
    log(f'[jobs] hospital + active candidates: {len(cand)}')

    items = []
    for i, r in enumerate(cand, 1):
        det = None
        try:
            det = parse_detail(r['idx'])
        except Exception as e1:
            time.sleep(0.8)
            try:
                det = parse_detail(r['idx'])
            except Exception as e2:
                log('  detail error (retry failed, list fallback)', r['idx'], str(e2)[:100])
        try:
            it = build_item(r, det, today) if det else build_item_fallback(r, today)
            if it:
                items.append(it)
            if args.debug:
                log('  ', 'KEEP' if it else 'skip', r['idx'], r['org'], '|', r['title'][:60])
        except Exception as e:
            log('  build error', r['idx'], str(e)[:120])
        time.sleep(0.12)

    # 중복 제거 + 정렬(마감 임박 순)
    uniq = {}
    for it in items:
        uniq[it['id']] = it
    items = sorted(uniq.values(), key=lambda x: (x['deadline'], x['id']))

    # 외부 지원 URL 유효성 검증(실패 시 알리오 원문으로 대체)
    if not args.no_verify:
        ext = [it for it in items if it['applySource'] == 'institution']
        if ext:
            def _chk(it):
                return it, verify_url(it['applyUrl'])
            with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
                for it, ok in ex.map(_chk, ext):
                    if not ok:
                        it['applyUrl'] = it['url']
                        it['applySource'] = 'alio'
        log(f'[jobs] verified external apply urls: {len(ext)}')

    for it in items:
        it.pop('_ext_candidates', None)

    prev_ids = set(j.get('id') for j in (prev or {}).get('jobs', []) if isinstance(j, dict))
    prev_hash = (prev or {}).get('hash', '')

    canon = json.dumps([[it['id'], it['title'], it['hospital'], it['regions'], it['deadline'], it['employment'],
                         it['tags'], it['url'], it['applyUrl'], it['people'], it['fields']] for it in items],
                       ensure_ascii=False, separators=(',', ':'))
    h = hashlib.sha256(canon.encode('utf-8')).hexdigest()[:16]
    changed = h != prev_hash
    updated_at = iso_kst(now) if changed else ((prev or {}).get('updatedAt') or iso_kst(now))

    new_ids = [it['id'] for it in items if it['id'] not in prev_ids] if prev else [it['id'] for it in items]
    new_items = [it for it in items if it['id'] in set(new_ids)]

    data = {
        'version': '2.9.0',
        'source': SOURCE_ID,
        'sourceName': SOURCE_NAME,
        'sourceOrg': SOURCE_ORG,
        'sourceUrl': 'https://job.alio.go.kr/recruit.do',
        'updatedAt': updated_at,
        'fetchedAt': iso_kst(now),
        'hash': h,
        'total': len(items),
        'counts': {
            'rn': sum(1 for x in items if 'rn' in x['tags']),
            'rn_new': sum(1 for x in items if 'rn_new' in x['tags']),
            'rn_exp': sum(1 for x in items if 'rn_exp' in x['tags']),
            'lpn': sum(1 for x in items if 'lpn' in x['tags']),
        },
        'jobs': items,
    }
    # 내용(해시)이 그대로면 기존 파일을 덮어쓰지 않는다 → 워크플로가 불필요한 커밋을 만들지 않음
    if prev is None or changed:
        with open(args.out, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        log(f'[jobs] wrote {args.out}: {len(items)} jobs, hash={h}, changed={changed}, new={len(new_ids)}')
    else:
        log(f'[jobs] unchanged {args.out}: {len(items)} jobs, hash={h}, new={len(new_ids)}')

    if args.run_out:
        run = {'hash': h, 'changed': changed, 'prevHash': prev_hash, 'total': len(items),
               'newIds': new_ids,
               'newItems': [{k: it.get(k) for k in ('id', 'title', 'hospital', 'regions', 'deadline', 'employment', 'tags', 'url', 'applyUrl')} for it in new_items],
               'updatedAt': updated_at}
        with open(args.run_out, 'w', encoding='utf-8') as f:
            json.dump(run, f, ensure_ascii=False, indent=1)
        log(f'[jobs] wrote {args.run_out}: new={len(new_ids)}')


if __name__ == '__main__':
    sys.exit(main())
