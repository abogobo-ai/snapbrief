# SnapBrief — Hybrid AI Reading Assistant

SnapBrief helps you digest long text fast: paste an article, email, report, or
notes, then **Summarize**, extract **Key points**, **Rewrite** it (formal or
friendly), or **Ask** questions about it.

What makes it hybrid: every task is answered **on-device first** by Gemini Nano
through the Chrome Prompt API — private, instant, offline, and free. When the
on-device model is not available on the machine, SnapBrief automatically falls
back to **Gemini in the cloud via Firebase AI Logic**. The result badge always
tells you which engine produced the answer, and how long it took.

Built for **#BuildHybridAI** (Web / Chrome platform), targeting the Grand Prize
and Best Web/Chrome.

## Stack

- **Firebase AI Logic** (Google AI backend) — cloud Gemini (`gemini-2.5-flash`)
- **Chrome Prompt API** (`LanguageModel`) — on-device Gemini Nano
- **Firestore** — per-user history (`users/{uid}/history`)
- **Firebase Anonymous Auth** — frictionless per-user identity
- **App Check** — required by Firebase AI Logic (debug token in dev,
  reCAPTCHA Enterprise in production)
- **Firebase Hosting** — deployment target
- Vite + vanilla JS, no UI framework

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the hybrid fallback chain
npm run build    # production build into dist/
```

### Demo mode (no setup)

With no Firebase configuration the app still runs end-to-end: on-device
inference works wherever Chrome offers Gemini Nano, and tasks that would need
the cloud are answered by a clearly-labelled local extractive **demo engine**
so the full flow can be tried and tested.

### Enable the real cloud fallback

1. Create a Firebase project (https://console.firebase.google.com), add a Web
   app, and enable: **AI Logic** (Google AI / Gemini Developer API backend),
   **Firestore**, **Anonymous Authentication**, and **App Check**.
2. Copy `.env.example` to `.env` and fill in the Web app config values.
3. For local development, App Check uses the debug token: run the app once,
   copy the debug token printed in the browser console, and register it in
   Firebase console → App Check → Manage debug tokens.
4. Deploy:

```bash
npm run build
npx firebase-tools deploy   # Hosting + Firestore rules
```

## How the hybrid chain works

`src/hybridEngine.js` is a small, environment-agnostic router (unit-tested in
`tests/engine.test.mjs`):

1. Ask the Prompt API for availability. If Gemini Nano is available (or
   downloadable), run there.
2. On any on-device failure, fall back to Firebase AI Logic cloud Gemini.
3. If Firebase is not configured, use the demo engine and label the result.

Adapters: `src/onDevice.js` (Prompt API), `src/firebase.js` (app init, App
Check, Auth, AI Logic cloud backend), `src/history.js` (Firestore with a
localStorage mirror for demo mode), `src/demoCloud.js` (demo engine).

## Privacy

On-device answers never leave the browser. Cloud answers send only the text
you submitted to Gemini via Firebase AI Logic. History is stored under your
own anonymous user id and protected by the Firestore rules in
`firestore.rules`.

## License

MIT
