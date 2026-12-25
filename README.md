# HELLO 2027 — A New Universe. A New Beginning.

A responsive, interactive cosmic New Year experience built with plain HTML, CSS, JavaScript, and Vercel serverless functions.

## Run locally
1. Open this folder in VS Code (or another editor).
2. Use the **Live Server** extension and open `index.html` (share links and `/api/*` work best over a local server; opening the file directly uses curated fallback text).
3. For full API testing, run `vercel dev` (requires the Vercel CLI).

## Preview shortcuts (local testing)
| URL | Shows |
| --- | --- |
| `index.html` | Live IST countdown → final 3 seconds → 2026 → 2027 transformation |
| `index.html?preview=after` | Full ending sequence: final 3 → 2 → 1 → 2026 → 2027 transformation → name entry → two-page journey |
| `index.html?preview=shift` | Midnight 2026 → 2027 transformation animation (leads into name entry) |
| `index.html?preview=personal` | Name-entry screen |
| `index.html?preview=wish&name=Aarav` | Page 1: personalized 2027 wish |
| `index.html?preview=boxes&name=Aarav` | Page 2: five PNG gift boxes |
| `index.html?preview=surprise&box=wishes&name=Aarav` | Surprise reveal for a box (`fortune`, `motivation`, `surprise`, `challenge`, `wishes`) |
| `index.html?g=<payload>` | Shared personalized wish (opens directly to page 1) |
| `index.html?s=<payload>` | Shared exact surprise (opens directly) |

## Experience flow
Countdown (IST, showing 2026) → Final 3 seconds → Midnight 2026 → 2027 transformation (with fireworks) → **Ask the visitor's name** → scrollable two-page journey:
1. **Page 1 — 2027 wish:** Happy New Year 2027 + personalized wish addressed to the visitor, with Share and Download PNG.
2. **Page 2 — Surprise boxes:** five downloadable PNG gift images (Fortune, Motivation, Surprise, Challenge, Special Wishes). Tap a gift to reveal its personalized surprise; X returns to the boxes. Each surprise can also be downloaded as a PNG keepsake card.

Visitors can freely scroll between page 1 and page 2 (or use the on-page buttons). The journey is strictly gated until the countdown ends. Shared links bypass the countdown and name form and open directly to the exact wish or surprise, with an invitation for the recipient to create their own.

## AI-generated messages (optional)
Two Vercel serverless functions generate greetings and surprises:
- `api/greeting.js` — `POST /api/greeting` with `{ "name": "Aarav" }`
- `api/surprise.js` — `POST /api/surprise` with `{ "name": "Aarav", "type": "fortune", "nonce": "..." }`

Set one of these environment variables in Vercel (Project Settings → Environment Variables) or in a local `.env` for `vercel dev`:
- `OPENAI_API_KEY` (optional: `OPENAI_MODEL`, defaults to `gpt-4o-mini`)
- or `GEMINI_API_KEY` (optional: `GEMINI_MODEL`, defaults to `gemini-2.0-flash`)

With no API key, or if the provider is unavailable, curated fallback content keeps every greeting and surprise working — including unlimited repeat openings.

## Important timing detail
The countdown targets the absolute instant `2026-12-31T18:30:00Z` (midnight 1 January 2027 IST). It does not restart on refresh.

## Deploy to Vercel
1. Push this folder to a GitHub repository (or use the Vercel CLI).
2. Import the project in Vercel; `vercel.json` already enables clean URLs and `api/` serverless functions are detected automatically.
3. Add `OPENAI_API_KEY` or `GEMINI_API_KEY` if you want AI-generated messages.
4. Deploy.

## Current status
Included:
- Responsive cosmic layout with animated starfield, pointer interaction, and click sparkles
- Accurate IST countdown, final 3-second sequence, celebration screen with canvas fireworks
- Fullscreen control
- Name entry, personalized 2027 wish, scrollable two-page journey, five PNG gift images with per-gift PNG download, surprise reveal (with opening animations) and downloadable PNG keepsake cards
- Shareable wish and exact-surprise links (copy, WhatsApp, X, native mobile share)
- Serverless AI endpoints with graceful fallback
- Self-contained cosmic background music and timed sound effects (`assets/audio/`), with an icon-only mute/unmute control (saved in `localStorage`)

Coming next:
- Final mobile testing and polish
- Final Vercel deployment

## Audio
All audio is generated locally as compact MP3 files in `assets/audio/` (no external services or API keys):
- `cosmic-countdown.mp3` — seamless 32-second calm, expectant cosmic pad + soft heartbeat sub + star sparkles (plays during the countdown)
- `cosmic-celebration.mp3` — seamless 32-second energetic 120 BPM uplifting synth track with kick, bass groove, and shimmering arpeggio (crossfades in when 2027 arrives, and stays on for the entire post-countdown experience)
- `tick.mp3` / `final-tick.mp3` — countdown seconds and final 3 → 2 → 1 pulses
- `year-shift.mp3` / `celebration.mp3` — midnight riser + impact + shimmering chord
- `firework-pop.mp3` — celebratory firework bursts
- `gift-open.mp3` / `reveal-chime.mp3` — gift unlock and wish/surprise reveal
- `ui-click.mp3` / `download.mp3` — subtle UI taps and PNG download confirmation

`audio.js` uses the Web Audio API (decoded `AudioBuffer`s rather than bare `<audio>` elements) so short effects fire reliably with no gap or autoplay decay. Browsers require a user gesture before audio can start, so the soundtrack and effects unlock on the first click/tap/key press. The single icon-only **speaker button** in the top bar toggles mute/unmute (switching between speaker and crossed-out speaker icons); the choice persists in `localStorage`.
