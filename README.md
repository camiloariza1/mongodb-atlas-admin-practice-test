# MongoDB Atlas Administrator — Practice Test

A static, zero-dependency practice test web app for the **MongoDB Certified Associate Atlas Administrator** certification path, featuring:

- **70 scenario-based questions** across all 6 exam domains (66 single-select + 4 multi-select), transcribed from the official question set
- **Immediate answer feedback** with green/red visual indicators and detailed `Why <Letter>:` explanations
- **Live question navigator sidebar** with progress counter (`Answered: X / 70`) and color-coded status dots
- **Finish & Review score screen** showing percentage score, correct/incorrect totals, and missed questions grouped by domain with one-click review
- **14 high-yield Decision Cards** for rapid pre-exam review
- **Light & Dark themes** and automatic progress persistence via `localStorage`

**Live site:** https://mongodb-atlas-practice-323012346725.us-west2.run.app

## Project Structure

- `index.html` — App shell and layout
- `styles.css` — Responsive light/dark design system
- `questions.js` — 70 MongoDB Atlas Administrator exam questions and explanations
- `decision-cards.js` — 14 high-yield study decision cards
- `app.js` — Interactive quiz, instant feedback, scoring, and navigation logic
- `server.js` — Minimal zero-dependency Node.js HTTP static server for Cloud Run (listens on `PORT`, defaults to `8080`)
- `package.json` — Node.js `start` script (`node server.js`, requires Node >= 22)
- `.firebaserc` — Bound Google Cloud project (`liquid-world-l3zd3`)
- `.gcloudignore` — Excludes git metadata, local files, and `README.md` from Cloud Run source uploads

## Running Locally

```bash
npm start
```

Open `http://localhost:8080` in your browser (or open `index.html` directly).

## Deploying to Google Cloud Run

This app is deployed as a source-based **Google Cloud Run** service using Node.js 22 (`--no-build` with `server.js`).

### Prerequisites

- Google Cloud SDK (`gcloud`) installed and signed in
- Active project configured (this repo is bound to Starter Tier project `liquid-world-l3zd3` in region `us-west2` via `.firebaserc`)

### Deploy / Redeploy

Run from the repository root:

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

> **Note:** On a standard billed Google Cloud project (non-Starter Tier), replace `--project` / `--region` with your own project and region, and you may omit `--max=1 --no-cpu-boost`.

### Verify Deployment

```bash
gcloud run services describe mongodb-atlas-practice \
  --project=liquid-world-l3zd3 \
  --region=us-west2 \
  --format="value(status.url)" \
  --quiet

gcloud run services describe mongodb-atlas-practice \
  --project=liquid-world-l3zd3 \
  --region=us-west2 \
  --format="yaml(status.conditions)" \
  --quiet
```

Confirm the `Ready` condition has `status: 'True'`.

## Alternative Static Hosts

Because the frontend is pure HTML/CSS/JS with no build step, you can also deploy it to:

1. **Vercel**: Import this GitHub repo in Vercel (Framework Preset: `Other`, Output Directory: `.`), or run `npx vercel`.
2. **Netlify**: Drag and drop this folder into Netlify Drop, or connect this GitHub repo.
3. **Cloudflare Pages**: Connect this GitHub repo with no build command and output directory `.`.
4. **GitHub Pages**: Enable **Settings → Pages → Deploy from branch (`main` / root)**.
