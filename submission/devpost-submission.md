# SnapBrief — Devpost Submission Text (#BuildHybridAI)

<!-- Draft prepared 27 Nov 2026. Fields map to the Devpost project form.
     Repo URL is final. The live-app line stays TODO-LIVE until the
     Firebase Hosting deploy runs (CLI on the build VM is not logged in;
     one interactive `firebase login` unblocks it). -->

## Project name

SnapBrief

## Tagline (elevator pitch)

Paste any long text and get a summary, key points, a rewrite, or answers —
computed **on-device first** by Gemini Nano, with Gemini in the cloud via
Firebase AI Logic as a seamless fallback.

## What it does

SnapBrief is a hybrid AI reading assistant for the web. You paste an article,
email thread, report, or meeting notes, pick a task — **Summarize**, **Key
points**, **Rewrite** (formal or friendly), or **Ask** a question about the
text — and SnapBrief produces the result in seconds.

Every task is routed through a hybrid engine:

1. **On-device first.** SnapBrief asks Chrome's Prompt API whether Gemini
   Nano is available. If it is, the task runs entirely on the user's machine:
   private (the text never leaves the browser), instant, offline-capable,
   and free.
2. **Cloud fallback.** If the on-device model is unavailable or errors, the
   task transparently falls back to cloud Gemini (`gemini-2.5-flash`) via
   **Firebase AI Logic** with the Google AI (Gemini Developer API) backend.
3. **Honest labelling.** Every result carries a badge showing which engine
   produced it and how long it took, and a live status pill shows the
   on-device and cloud engine states. There is also a clearly labelled local
   demo engine so the full flow can be tried with zero configuration.

Results are saved to a per-user history in **Firestore**, keyed by a
**Firebase Anonymous Auth** identity and protected by owner-only security
rules, so your briefs follow you without any sign-up friction.

## How I built it

- **Hybrid router** (`src/hybridEngine.js`): a small environment-agnostic
  router — on-device → cloud → demo — with an attempts log. It is covered by
  unit tests (`tests/engine.test.mjs`, 7/7 passing) that verify on-device
  wins when available, cloud fallback on unavailability and on error, demo
  mode behaviour, and prompt construction.
- **On-device adapter** (`src/onDevice.js`): Gemini Nano through the Chrome
  Prompt API (`LanguageModel`, with the legacy `window.ai.languageModel`
  surface also handled), availability normalization, and model-download
  progress reporting.
- **Cloud adapter** (`src/firebase.js`): Firebase app init from Vite env
  vars, App Check wiring (debug token in development, reCAPTCHA Enterprise
  in production), Anonymous Auth, and the Firebase AI Logic cloud backend
  (`getAI` + `GoogleAIBackend`, model `gemini-2.5-flash`).
- **History** (`src/history.js`): Firestore collection
  `users/{uid}/history` with owner-only rules (`firestore.rules`), plus a
  localStorage mirror for demo mode.
- **UI**: Vite + vanilla JS/CSS — no framework. Live engine status pills,
  per-result engine badge and latency, history panel.
- **Hosting**: Firebase Hosting with SPA rewrites and COOP/COEP headers.

## Challenges I ran into

- The Prompt API's availability states (`available`, `downloadable`,
  `downloading`, `unavailable`) differ across Chrome versions and surfaces;
  the on-device adapter normalizes them so the router sees one contract.
- Firebase AI Logic enforces App Check, so the dev flow needs the App Check
  debug token registered after the first run — this is documented in the
  README so anyone cloning the repo can reproduce it.
- Keeping the demo mode honest: without Firebase config the app still runs
  end-to-end, but every demo result is explicitly labelled so it can never
  be mistaken for a real model answer.

## What I learned

- Hybrid routing is mostly about contracts and failure modes, not models:
  once each engine adapter exposes the same `run(task, text)` shape, the
  fallback chain becomes a small, testable piece of logic.
- On-device-first is a privacy feature users can feel — the engine badge
  turns an invisible architecture choice into a visible trust signal.

## What's next

- Code-split the Firebase SDK chunk to slim the initial load.
- URL ingestion (fetch and extract article text) next to paste.
- Streaming output for long summaries, and per-task model preferences.
- App Check with reCAPTCHA Enterprise for the production deployment, and
  richer history (search, export, shareable briefs).

## Built with

- Firebase AI Logic (Google AI / Gemini Developer API backend)
- Gemini 2.5 Flash (cloud) · Gemini Nano via Chrome Prompt API (on-device)
- Firestore · Firebase Anonymous Authentication · App Check · Firebase Hosting
- Vite · Vanilla JavaScript/CSS · Node test runner

## Links

- **Live app:** TODO-LIVE (Firebase Hosting URL — pending one interactive
  `firebase login` on the build machine, then
  `npx firebase-tools deploy --only hosting,firestore:rules`)
- **Public repo:** https://github.com/abogobo-ai/snapbrief
- **Demo video:** TODO (recorded separately, < 3 min)
