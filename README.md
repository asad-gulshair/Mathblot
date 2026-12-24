# MathBlot

**Play it now: [mathblot.mathblotapp.workers.dev](https://mathblot.mathblotapp.workers.dev/)** (free, no sign-up)

Maths that makes you think. Blot the robot is always sure of himself, and
often wrong: you solve the puzzle first, then catch his mistake and explain
why. Topic by topic, in the order schools teach it, for ages 7 to adult.

What's open now: three topics (Fractions, Multiply and divide, Decimals and
percentages) with 9 islands and 72 steps, Catch Blot reasoning puzzles, today's puzzle at 3 levels, a 2-minute
level check, skill tracking with review, and a weekly parent report.

## Quick start
Needs [Node.js 20+](https://nodejs.org).

```bash
npm install
npm run dev        # opens http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Run locally with live reload |
| `npm run build` | Make the production site in `dist/` |
| `npm run preview` | Serve the built site at http://localhost:4173 |
| `npm run lint` | Check the code for mistakes |
| `npm test` | Build, then play the whole game in a browser on laptop and phone screens |

Tests need Python 3 once: `pip install playwright pillow` and `python -m playwright install chromium`.

## Project structure
```
mathblot/
├── index.html               page markup
├── public/                  files served as they are (favicon)
├── src/
│   ├── main.js              entry point
│   ├── styles/              base, landing, game, islands
│   ├── landing/             front page, island art, setup dialog
│   ├── game/                3D town, check, Fraction Islands
│   └── lib/                 storage, Supabase client, cloud sync
├── supabase/
│   └── migrations/          database tables and security rules
├── tests/                   browser tests (Playwright)
└── docs/architecture.md     how the pieces fit together
```

## Database (optional)
The game works without a database; progress is saved in the browser.
To add Supabase, follow [`supabase/README.md`](supabase/README.md), then copy
`.env.example` to `.env` and fill in your project URL and publishable key.

## Deploy (Cloudflare)
1. On dash.cloudflare.com: **Workers & Pages → Create → Import a repository**, pick the `Mathblot` repo.
2. Build command `npm run build`, deploy command `npx wrangler deploy` (it reads `wrangler.jsonc`, which serves `dist`).
3. **Settings → Build → Variables and secrets** (build-time, not runtime): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_CONTACT_EMAIL`, and `NODE_VERSION` = `20`.
4. Deploy. You get `https://mathblot.<account>.workers.dev`. Every `git push` to `main` deploys again.
5. In Supabase, **Authentication → URL Configuration**: set the site address as Site URL and add `https://<address>/**` to Redirect URLs.
6. Later: **Settings → Domains & Routes** to use your own domain.

`public/_headers` sets long caching for built files and security headers, including a Content Security Policy that only allows this site and Supabase. The tests serve the site with the same headers. Pages serves `404.html` for unknown addresses and drops `.html` from links.

## Status
- Done: privacy and terms pages, bundled fonts (no third-party requests), works without 3D graphics, front page, 2-minute fraction check with explained answers, Island 1 (Pizza Island), Island 2 (Sweet Shop Isle), Island 3 (Frog Path), MathBlot Plus screen (early access, payments not live), 3D town, parent report
- Next: Islands 4–8, payments (Paddle or Lemon Squeezy), sign-in with Supabase, adult mode, teacher view
