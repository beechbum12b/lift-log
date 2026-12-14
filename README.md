# Lift Log

A workout tracker for two people that runs from your phone's home screen.

**Live app:** https://beechbum12b.github.io/lift-log/

## What it does

- Three programs: PPL Program 1, Program 1 (7-day split), and Hypertrophy 4-Day + Partner Cardio. Repeat a cycle or switch at any time; each person picks their own.
- Logs weight and reps for every warm-up, work, heavy and drop set.
- PRs tab: heaviest weight and reps per exercise, updated on every save.
- Suggested weights built from your PRs and last session. Top out the rep range and the next target goes up.
- Apple Watch fields (duration, calories, heart rate) on every session.
- Partner tab and banner: see when the other person logs a workout (needs the sync setup below).
- Profiles, lb or kg, export and import backups.
- Import programs: load extra programs from a private file in Settings, Program. Imported programs stay on your devices and never live in this repo.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page and styles |
| `app.js` | App logic |
| `programs.js` | The workout programs. Edit this to change exercises, sets or reps |
| `config.js` | Your Supabase details for sync |
| `supabase.sql` | One-time database setup |

## Turn on sync and the partner feed (about 10 minutes, free)

1. Create a free account at supabase.com and make a new project. Any name and region.
2. In the project, open **SQL Editor**, click **New query**, paste everything from `supabase.sql`, and click **Run**.
3. Open **Authentication**, then **Sign In / Providers**, then **Email**. Turn **Confirm email** off and save. (The free plan can only email your own Supabase team, so the app signs in with email and password and sends no emails.)
4. Open **Project Settings**, then **API** (or the **Connect** button). Copy the **Project URL** and the **anon / publishable** key.
5. Edit `config.js` in this repo, paste the two values between the quotes, and commit.
6. On each phone: Settings, Sync and partner, Create account. Each person uses their own email. Enter your name and the same household code on both phones.

The anon key is meant to be public. The rules in `supabase.sql` only let signed-in people read sessions from their own household, and only change their own. Pick a household code that is hard to guess.

Without this setup the app still works; logs just stay on each phone.

## Where your data lives

Sessions are always saved on the phone first. With sync on they are also copied to your Supabase project, so a new phone gets your history back when you sign in. Export a backup from Settings now and then either way.

## Add it to your phone

- **iPhone:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the link in Chrome, tap the menu, then Add to Home screen.

## Updating

No build step. Edit a file and commit to `main`; GitHub Pages redeploys in about a minute. If you change `app.js` or `programs.js`, bump the `?v=` number on the script tags at the bottom of `index.html` so phones pick up the new version.
