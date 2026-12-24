# MongoDB Atlas Administrator — Practice Test

A static, zero-dependency practice test web app for the **MongoDB Certified Associate Atlas Administrator** certification path, featuring:

- **70 scenario-based questions** across all 5 exam domains (14 questions per domain: 60 single-select + 10 multi-select)
- **Immediate answer feedback** with green/red visual indicators and detailed `Why <Letter>:` explanations
- **Live question navigator sidebar** with progress counter (`Answered: X / 70`) and color-coded status dots
- **Finish & Review score screen** showing percentage score, correct/incorrect totals, and missed questions grouped by domain with one-click review
- **14 high-yield Decision Cards** for rapid pre-exam review
- **Light & Dark themes** and automatic progress persistence via `localStorage`

## Project Structure

- `index.html` — App shell and layout
- `styles.css` — Responsive light/dark design system
- `questions.js` — 60 MongoDB Atlas Administrator exam questions and explanations
- `decision-cards.js` — 14 high-yield study decision cards
- `app.js` — Interactive quiz, instant feedback, scoring, and navigation logic

## Deploying

Because this is a pure static site (HTML, CSS, JS — no build step required), you can deploy it for free in under 2 minutes on any static host:

1. **Vercel** (same platform as the reference site): Push to GitHub and import the repo in Vercel (Framework Preset: `Other`, Output Directory: `.`), or run `npx vercel` inside this folder.
2. **Netlify**: Drag and drop this folder into Netlify Drop, or connect your GitHub repo.
3. **Cloudflare Pages**: Connect your GitHub repo with no build command and output directory `.`.
4. **GitHub Pages**: Push to a GitHub repo and enable **Settings → Pages → Deploy from branch (`main` / root)**.
