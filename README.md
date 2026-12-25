# Utkarsh Kannaujiya — Developer Notebook & Portfolio

🌐 **Live site:** https://utkarshportfolio-kohl.vercel.app/

Personal portfolio styled like a warm graph-paper engineering notebook, built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

## Features
- **Paper & ink aesthetic** with self-drawing SVG doodles, draggable sticky notes, highlighter sweeps, a masking-tape marquee, and a scroll-tracking paper plane.
- **Projects showcase** — Codec 2026 winning team web project and Darbar Game (*Raja Mantri Chor Sipahi*).
- **Open Source Logbook** — Auto-synced **GitHub** PRs and **GNOME GitLab** stats/MRs/issues with pinned organisation cards, org filtering, and a searchable full-page Archive view (`Show all`).
- **Competitive Programming Desk** — Auto-synced **LeetCode**, **Codeforces**, and **CodeChef** cards with rating sparklines and a searchable Contest & Upsolve Archive.
- **Hidden Owner Editor** — Edit stats/notes locally and export `src/data/portfolioData.json` via `Ctrl + Shift + E` or `/?edit=1` (completely hidden from public visitors).

## Local Development
```bash
npm install
npm run dev
```

## Auto-Sync Stats
All data lives in `src/data/portfolioData.json`.

- **Manual local sync**:
  ```bash
  npm run sync
  ```
- **Automatic sync on GitHub**: `.github/workflows/sync-stats.yml` runs every **6 hours** (and manually via **Actions → Sync Portfolio Stats → Run workflow**) to update Codeforces, LeetCode, CodeChef, GitHub PRs/heatmap, and GNOME GitLab stats automatically.
- **Hide an organisation**: Add its name to `openSource.hiddenOrgs` in `src/data/portfolioData.json` (currently excludes `wagtail`).

## Deploy on Vercel
1. Push this repo to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new) — `vercel.json` is already configured (Vite, build command `npm run build`, output directory `dist`).
3. Click **Deploy**. Every commit (including 6-hour auto-sync commits from GitHub Actions) rebuilds automatically.
