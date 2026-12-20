# MathBlot

A maths adventure where learners catch a robot's mistakes. Picture puzzles,
a 2-minute level check, and 8 Fraction Islands. For ages 7 to adult.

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

## Status
- Done: front page, 2-minute fraction check with explained answers, Island 1 (Pizza Island), Island 2 (Sweet Shop Isle), Island 3 (Frog Path), MathBlot Plus screen (early access, payments not live), 3D town, parent report
- Next: Islands 4–8, payments (Paddle or Lemon Squeezy), sign-in with Supabase, adult mode, teacher view
