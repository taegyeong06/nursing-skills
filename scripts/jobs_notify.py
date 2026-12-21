#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rnloom v2.4.0 — 수집된 병원 공고를 사이트 알림 피드 + Brevo 이메일 알림으로 전달하는 워크플로 스크립트

GitHub Actions(.github/workflows/jobs-cron.yml)에서 수집 직후 실행:
    python3 scripts/jobs_notify.py --data jobs-data.json --run tmp_jobs_run.json --endpoint https://rnloom.pages.dev/api/jobs-notify
 - WORKER_TOKEN 환경변수 필요(공유 토큰, DB job_alert_config.worker_token 과 대조).
 - 실패해도 워크플로를 중단하지 않음(사이트 배포는 이미 완료된 상태)."""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', default='jobs-data.json')
    ap.add_argument('--run', default='tmp_jobs_run.json')
    ap.add_argument('--endpoint', default='https://rnloom.pages.dev/api/jobs-notify')
    ap.add_argument('--token', default=os.environ.get('WORKER_TOKEN', ''))
    args = ap.parse_args()

    if not args.token:
        print('[notify] WORKER_TOKEN missing — skip', flush=True)
        return 0
    if not os.path.exists(args.run) or not os.path.exists(args.data):
        print('[notify] run/data file missing — skip', flush=True)
        return 0
    run = json.load(open(args.run, encoding='utf-8'))
    data = json.load(open(args.data, encoding='utf-8'))
    payload = {
        'token': args.token,
        'hash': run.get('hash') or data.get('hash') or '',
        'items': data.get('jobs', []),
        'newItems': run.get('newItems', []),
    }
    req = urllib.request.Request(args.endpoint, data=json.dumps(payload, ensure_ascii=False).encode('utf-8'),
                                 headers={'Content-Type': 'application/json', 'User-Agent': 'RnloomJobsBot/2.1'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=45) as r:
            body = r.read().decode('utf-8', 'ignore')
            print('[notify] HTTP', r.status, body[:600], flush=True)
    except urllib.error.HTTPError as e:
        print('[notify] HTTP', e.code, e.read().decode('utf-8', 'ignore')[:600], flush=True)
    except Exception as e:
        print('[notify] error:', str(e)[:200], flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
