# sim-suyeon.github.io

```
src/content/notes/   글 (.md) — 폴더 = 행성, 하위 폴더 = 위성
src/data/folders.json  폴더 한글 이름, 최상위 순서
public/orbit.js      화면
public/img/          그림
```

## 글

```md
---
title: 제목
date: 2026-12-18
draft: true   # 숨기기 (선택)
---

본문
![](/img/a.png)
```

## 실행

```bash
npm install
npm run dev     # localhost:4321
npm run build
```

## 배포

```bash
git push origin main   # Actions → Pages
```
