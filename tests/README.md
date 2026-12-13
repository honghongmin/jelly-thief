# 테스트

`python3 src/build.py` 로 `index.html`(배포용)과 `/tmp/mt/index.html`(테스트용, 가짜 서버 사용)을 만든다.

1. `cp tests/fake.js /tmp/mt/` 후 `cd /tmp/mt && python3 -m http.server 8765`
2. `python3 tests/t3.py` (2인 멀티), `t8.py` (협동 혼자), `t9.py` (협동 2인) 등 실행 — Playwright + Chrome 필요
