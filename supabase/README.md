# Database (Supabase)

MathBlot runs fully without a database. When you add Supabase, progress is
also copied to the cloud, so a learner can continue on another device and
parents can see reports.

## Set up
1. Create a project at https://supabase.com (free plan is enough to start).
2. Open **SQL Editor**, paste `migrations/20261219000000_init.sql`, run it.
   (Or with the Supabase CLI: `supabase link` then `supabase db push`.)
3. Copy the **Project URL** (click **Connect** at the top of the dashboard) and the
   **publishable key** (**Settings → API Keys**, starts with `sb_publishable_`).
4. In the project root, copy `.env.example` to `.env` and paste both values.
5. Restart `npm run dev`.

Never put the secret key (`sb_secret_...`, called `service_role` in older projects) in `.env` or in the browser. It is only for
server code such as the payment webhook.

## Tables
| Table | What it holds |
|---|---|
| `profiles` | One row per signed-in person (parent, teacher or adult learner) |
| `learners` | Who plays: a child, a class, or the person themself |
| `progress` | The full game state as JSON, synced from the browser |
| `check_results` | Every 2-minute check, for "first vs latest" in the report |
| `island_progress` | Stars per island step |
| `subscriptions` | Paid plan status, written only by the payment webhook |

Row level security is on for every table: a user can only read and change
their own rows.
