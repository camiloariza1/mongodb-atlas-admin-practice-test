# MongoDB Atlas Administrator — Practice Test

A static, zero-dependency practice test web app for the **MongoDB Certified Associate Atlas Administrator** certification path, featuring:

- **70 scenario-based questions** across all 6 exam domains (66 single-select + 4 multi-select), transcribed from the official question set
- **Immediate answer feedback** with green/red visual indicators and detailed `Why <Letter>:` explanations
- **Live question navigator sidebar** with progress counter (`Answered: X / 70`) and color-coded status dots
- **Finish & Review score screen** showing percentage score, correct/incorrect totals, and missed questions grouped by domain with one-click review
- **14 high-yield Decision Cards** for rapid pre-exam review
- **Light & Dark themes** and automatic progress persistence via `localStorage`

**Live site:** https://mongodb-atlas-admin-practice-test.vercel.app

## Project Structure

- `index.html` — App shell and layout
- `styles.css` — Responsive light/dark design system
- `questions.js` — 70 MongoDB Atlas Administrator exam questions and explanations
- `decision-cards.js` — 14 high-yield study decision cards
- `app.js` — Interactive quiz, instant feedback, scoring, and navigation logic
- `server.js` — Minimal zero-dependency Node.js HTTP server for local preview (`npm start`)
- `vercel.json` — Static deployment configuration for Vercel
- `package.json` — Node.js `start` script (`node server.js`, requires Node >= 22)

## Running Locally

```bash
npm start
```

Open `http://localhost:8080` in your browser (or open `index.html` directly).

## Deploying to Vercel

This app is hosted on **Vercel** and connected to this GitHub repository.

- Production branch: `main`
- Live URL: https://mongodb-atlas-admin-practice-test.vercel.app
- Every push to `main` triggers an automatic production deployment.
- `vercel.json` copies the static frontend files into `dist/` for deployment.

Manual production deploy:

```bash
npx vercel@latest --prod
```
