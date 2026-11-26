// Firebase bootstrap: app init, App Check, anonymous Auth, Firestore,
// and the Firebase AI Logic cloud backend (Gemini).
//
// Configuration comes from Vite env vars (see .env.example). When no config is
// present the app runs in demo mode: `firebaseState.configured === false` and
// the cloud backend reports `configured: false`, so the hybrid engine falls
// through to the demo engine. No credentials are hard-coded anywhere.

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';

const env = import.meta.env || {};
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const firebaseState = {
  configured: Boolean(config.apiKey && config.projectId && config.appId),
  app: null,
  auth: null,
  db: null,
  user: null,
};

export function initFirebase() {
  if (!firebaseState.configured || firebaseState.app) return firebaseState;
  const app = initializeApp(config);
  firebaseState.app = app;

  // Firebase AI Logic requires App Check. In development / for the hackathon
  // demo, a debug token is accepted (see README: enable the debug token in
  // the Firebase console, or set a reCAPTCHA Enterprise site key for prod).
  if (env.DEV) {
    // eslint-disable-next-line no-undef
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  const siteKey = env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;
  if (siteKey) {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }

  firebaseState.auth = getAuth(app);
  firebaseState.db = getFirestore(app);
  onAuthStateChanged(firebaseState.auth, (user) => {
    firebaseState.user = user;
  });
  // Anonymous sign-in: enough for per-user history without any friction.
  signInAnonymously(firebaseState.auth).catch(() => {
    /* history simply stays local if auth is unavailable */
  });
  return firebaseState;
}

export const cloudBackend = {
  get configured() {
    return firebaseState.configured;
  },
  async run(prompt) {
    initFirebase();
    if (!firebaseState.app) throw new Error('Firebase not configured');
    const ai = getAI(firebaseState.app, { backend: new GoogleAIBackend() });
    const model = getGenerativeModel(ai, { model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    return result.response.text();
  },
};
