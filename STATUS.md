# SnapBrief — #BuildHybridAI status

_Last updated: Thu 26 Nov 2026 (WIB), day-1 build session._
_Deadline: Mon 1 Dec 2026 05:00 WIB (30 Nov 14:00 PT). Nothing submitted to Devpost yet._

## 1. Eligibility — VERIFIED ELIGIBLE ✅

Checked against the **official rules** at
https://firebasehybridaihackathon.devpost.com/rules (read 26 Nov 2026):

- Header: "CONTEST IS OPEN TO EVERYONE EXCEPT FOR RESIDENTS OF BRAZIL, ITALY,
  QUEBEC, CRIMEA, CUBA, IRAN, SYRIA, NORTH KOREA, SUDAN, BELARUS, RUSSIA, AND
  OR AS LISTED AS INELIGIBLE IN THE ELIGIBILITY SECTION BELOW."
- Section 3 (Eligibility): entrant must "(1) be above the age of majority in
  the country, state, province or jurisdiction of residence (or at least
  twenty years old in Taiwan) at the time of entry; (2) not be a resident of
  … Brazil, Quebec, Crimea, Russia, Italy, Syria, Sudan, Belarus, Cuba, Iran,
  and North Korea and any other country designated by the OFAC …"

**Indonesia is not on the exclusion list → xuqing (resident of Indonesia,
above age of majority) is eligible.** The "Taiwan age-20+" wording that
worried us applies only to residents of Taiwan; the general rule is age of
majority in one's own country. Registration as abogobo-ai had already
succeeded; this confirms the build is worth doing.

Other rules noted: Web (Chrome) platform = "Integrating with Gemini Nano 4
via Firebase AI Logic"; Firebase AI Logic **requires App Check** (debug
tokens accepted in submissions); app must support English; deliverables =
working app + public open-source repo + demo video < 3 min; judging
Dec 10–16, winners ~Dec 21.

## 2. What is built (day 1 — Thu 26 Nov)

**SnapBrief** — a hybrid AI reading assistant (paste text/URL → summarize,
key points, rewrite formal/friendly, ask questions). Repo: this directory,
git commit `cd84d68`.

- `src/hybridEngine.js` — environment-agnostic hybrid router: **on-device
  first → cloud fallback → demo fallback**, with an attempts log. Unit-tested.
- `src/onDevice.js` — Gemini Nano via the Chrome Prompt API (`LanguageModel`,
  legacy `window.ai.languageModel` also handled); availability normalization
  + model-download progress callback.
- `src/firebase.js` — Firebase app init from Vite env vars, App Check wiring
  (debug token in dev, reCAPTCHA Enterprise key in prod), Anonymous Auth, and
  the **Firebase AI Logic cloud backend** (`getAI` + `GoogleAIBackend`,
  model `gemini-2.5-flash`).
- `src/history.js` — history in **Firestore** (`users/{uid}/history`, owner-only
  rules in `firestore.rules`) with a localStorage mirror for demo mode.
- `src/demoCloud.js` — local extractive demo engine so the full flow works
  with zero credentials; output always labelled `[DEMO]`.
- `index.html` + `src/main.js` + `src/style.css` — UI with live engine status
  pills (on-device / cloud), per-result engine badge + latency, history panel.
- `firebase.json` (Hosting rewrites + COOP/COEP headers), `.firebaserc`,
  `firestore.rules`, `firestore.indexes.json`, `.env.example`.
- `README.md` — run/deploy instructions, App Check debug-token steps.

### Verified locally today
- `npm install` OK (firebase ^12.6.0, vite ^7.2.4).
- `npm test` — **7/7 pass** (on-device wins, cloud fallback on
  unavailable + on error, demo mode, ask-passage match, prompt building).
  Log: `logs/test.log`.
- `npm run build` — **exit 0**, `dist/` produced (JS ~600 KB, mostly the
  Firebase SDK; gzip ~181 KB). Log: `logs/build.log`.
- Served `dist/` over a local HTTP server: index 200 with correct title,
  JS asset 200 (600,367 B), CSS 200 (3,312 B) — page + assets load.
- NOT yet verified in a real browser: the actual Gemini Nano Prompt API path
  and the live Firebase AI Logic path (both need a browser + Firebase
  project; see blockers). The fallback logic between them is unit-tested.

## 3. How to run

```bash
npm install
npm run dev     # demo mode works immediately, no config needed
npm test
npm run build
```

## 4. Blockers / what is still needed

1. **A Firebase project (needs xuqing's Google account — cannot be created
   by the agent):** create a project at console.firebase.google.com, add a
   Web app, enable **AI Logic** (Gemini Developer API backend), **Firestore**,
   **Anonymous Auth**, **App Check**; then fill `.env` from `.env.example`
   with the Web app config (apiKey, authDomain, projectId, storageBucket,
   messagingSenderId, appId) and set the project id in `.firebaserc`.
   Optionally also apply for the hackathon's Google Account Quota (Sprint 3
   request window closed Wed 25 Nov 10:00 PT; accounts sent Fri 27 Nov) —
   the free tier is enough for this app, quota is a nice-to-have.
2. **App Check debug token registration** (1 minute, after first run with
   `.env` in place): copy the debug token from the browser console and add it
   under Firebase console → App Check → Manage debug tokens.
3. **A browser check** of the on-device path in Chrome (Prompt API /
   Gemini Nano availability) — agent has no live browser in this session.
4. **Public GitHub repo** for the submission (repo currently local-only;
   push under github.com/abogobo-ai before submitting).
5. **Demo video < 3 min** — needs screen recording + narration (xuqing
   records/uploads; agent can prepare the script + shot list).
6. **Deploy** to Firebase Hosting once the project exists
   (`npx firebase-tools deploy`).

## 5. Next steps (per brief schedule)

- **Fri 27 Nov:** with Firebase config in place, verify the real cloud path
  end-to-end + App Check debug token; verify on-device path in Chrome;
  push public repo.
- **Sat 28 Nov:** polish (code-split the Firebase chunk, sample texts,
  screenshots), draft Devpost submission text + video script.
  (Note: Agentware window also runs Sat–Mon — keep this scope frozen.)
- **Sun 29 Nov:** record demo video, final test, **submit on Devpost Sunday
  night** — do not wait for the Mon 05:00 WIB deadline.
