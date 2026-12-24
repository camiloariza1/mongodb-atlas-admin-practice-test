# AGENTS.md

Instructions for AI coding agents working in this repository.

## Overview

Static, zero-dependency practice test web app for the **MongoDB Certified Associate Atlas Administrator** certification path. No build step, no bundler, no frontend framework.

- **Questions:** 70 original scenario-based questions in `questions.js` (66 single-select + 4 multi-select) mapped to the six official exam domains
- **Decision Cards:** 14 study cards in `decision-cards.js`
- **UI & State:** `index.html`, `styles.css`, `app.js` (answers `atlas_admin_practice_answers_v3`, theme `atlas_admin_practice_theme_v1`, and session position/view/pending multi-select `atlas_admin_practice_session_v1` stored in `localStorage`). Desktop uses the persistent sidebar; `<=900px` uses an off-canvas drawer, compact top bar, and bottom action bar. Hover effects are gated behind `@media (hover: hover) and (pointer: fine)`.
- **Server:** `server.js` serves only an explicit allowlist of static files (`ALLOWED_FILES`) on `process.env.PORT || 8080`

## Conventions

- Keep everything zero-dependency (Vanilla HTML/CSS/JS + Node built-in `node:http`, `node:fs`, `node:path`).
- If adding a new static asset, add its filename to `ALLOWED_FILES` in `server.js` and to the `buildCommand` copy list in `vercel.json`.
- Every question in `questions.js` must have:
  - `options` as an array of 4 or 5 answer choices
  - Single-select: `correct` as integer index into `options`, and `explanation` starting with `Why <Letter>:`
  - Multi-select: `multiSelect: true`, `selectCount: <N>`, `correct` as sorted array of indices, and `explanation` starting with `Why <L1> & <L2>:` (or `Why <L1> & <L2> & <L3>:` for three correct answers)
  - Optional `situation`, `prompt`, and `code` fields (rendered in that order; `code` uses a `<pre>` block)
- Run syntax and bank checks after editing JS files:

```bash
node --check app.js && node --check server.js
node -e '
const fs = require("fs");
global.window = {};
eval(fs.readFileSync("questions.js", "utf8"));
const letters = ["A","B","C","D","E"];
for (const q of window.QUESTIONS) {
  if (![4, 5].includes(q.options.length)) throw new Error("Q" + q.id + " invalid options length");
  const prefix = q.multiSelect
    ? `Why ${q.correct.map(i => letters[i]).join(" & ")}:`
    : `Why ${letters[q.correct]}:`;
  if (!q.explanation.startsWith(prefix)) throw new Error("Q" + q.id + " explanation mismatch");
}
console.log("Validated", window.QUESTIONS.length, "questions");
'
```

## Deploying to Vercel

- **Project:** `mongodb-atlas-admin-practice-test`
- **Vercel scope:** `camiloariza1s-projects`
- **Live URL:** `https://mongodb-atlas-admin-practice-test.vercel.app`
- **Production branch:** `main`
- **GitHub repo:** `camiloariza1/mongodb-atlas-admin-practice-test`

### Automatic Deploy

Every push to `main` triggers a production deployment through the Vercel GitHub integration.

### Manual Deploy

```bash
npx vercel@latest --prod
```

### Static Build Rules

- Deployment uses `vercel.json`, which copies `index.html`, `styles.css`, `app.js`, `questions.js`, and `decision-cards.js` into `dist/`.
- If adding any new static asset, update the `buildCommand` copy list in `vercel.json`.
- `server.js` is only for local preview with `npm start`; do not deploy it as a Vercel serverless function.

### Verify After Deploy

```bash
curl -sS -I https://mongodb-atlas-admin-practice-test.vercel.app/ | head
```

Confirm HTTP `200` and that the page/assets are served by `server: Vercel`.
