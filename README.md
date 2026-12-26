# West Valley Periodontics website

The new westvalleyperio.com: Astro 7 + Tailwind CSS 4, hosted on Cloudflare Workers, appointment and doctor referral forms emailed via Resend.

- **Maintaining it:** open this repo in Claude Code and ask for the change in plain English. `CLAUDE.md` tells Claude how everything works.
- **Launch & accounts:** see `HANDOFF.md`.
- **Photos:** see `IMAGES.md`.
- **Built for visibility** in Google and AI assistants: answer-first copy, symptom pages, office pages, doctor profile pages, JSON-LD structured data (`src/lib/schema.ts`), `robots.txt` that welcomes AI search crawlers, and a generated `/llms.txt`.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 22.23+) |
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run build` | Build the site into `dist/` |
| `npm run check` | Type/content check (must report 0 errors) |
| `npm run preview` | Run the built site in the Cloudflare runtime (http://localhost:8787), including the form API. Put test secrets in a `.dev.vars` file (never committed). |

Pushing to `main` publishes automatically (Cloudflare Workers Builds).
