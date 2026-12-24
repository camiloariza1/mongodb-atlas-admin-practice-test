# AGENTS.md

Instructions for AI coding agents working in this repository.

## Overview

Static, zero-dependency practice test web app for the **MongoDB Certified Associate Atlas Administrator** certification path. No build step, no bundler, no frontend framework.

- **Questions:** 70 original scenario-based questions in `questions.js` (66 single-select + 4 multi-select) mapped to the six official exam domains
- **Decision Cards:** 14 study cards in `decision-cards.js`
- **UI & State:** `index.html`, `styles.css`, `app.js` (progress and theme stored in `localStorage`)
- **Server:** `server.js` serves only an explicit allowlist of static files (`ALLOWED_FILES`) on `process.env.PORT || 8080`

## Conventions

- Keep everything zero-dependency (Vanilla HTML/CSS/JS + Node built-in `node:http`, `node:fs`, `node:path`).
- If adding a new static asset served by Cloud Run, add its filename to `ALLOWED_FILES` in `server.js`.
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

## Deploying to Google Cloud Run

- **Project:** `liquid-world-l3zd3` (Google Cloud Starter Tier, also set in `.firebaserc`)
- **Service:** `mongodb-atlas-practice`
- **Region:** `us-west2` (canonical project region — do not deploy to a secondary region)
- **Live URL:** `https://mongodb-atlas-practice-323012346725.us-west2.run.app`

### Deploy Command

```bash
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy mongodb-atlas-practice \
  --project=liquid-world-l3zd3 \
  --source . \
  --no-build \
  --base-image=nodejs22 \
  --run-upload \
  --region=us-west2 \
  --allow-unauthenticated \
  --labels=managed-by=antigravity \
  --max=1 \
  --no-cpu-boost \
  --quiet
```

### Starter Tier Rules

- Always keep `--no-build --base-image=nodejs22 --run-upload --max=1 --no-cpu-boost`.
- Never run `gcloud services enable`, `gcloud builds submit`, or `gcloud billing projects link` on this Starter Tier project.
- Keep `.gcloudignore` excluding `.git/`, `.env*`, and `README.md`.

### Verify After Deploy

```bash
gcloud run services describe mongodb-atlas-practice \
  --project=liquid-world-l3zd3 \
  --region=us-west2 \
  --format="yaml(status.conditions)" \
  --quiet
```

Ensure the `Ready` condition has `status: 'True'`.
