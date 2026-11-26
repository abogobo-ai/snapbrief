// Hybrid engine router — the heart of SnapBrief.
//
// Policy (matches the #BuildHybridAI brief: on-device first, cloud fallback):
//   1. If the on-device model (Gemini Nano via the Chrome Prompt API) reports
//      itself available, run the task there. Private, instant, offline, free.
//   2. If on-device is unavailable or errors, fall back to the cloud model
//      (Gemini via Firebase AI Logic) when Firebase is configured.
//   3. If neither is reachable, use the local demo engine so the product flow
//      still works end-to-end; the result is clearly labelled "demo".
//
// This module is environment-agnostic (no window / no Firebase imports) so it
// can be unit-tested in Node. Adapters for the real backends live in
// onDevice.js, cloud.js and demoCloud.js.

export const TASKS = {
  summarize: {
    label: 'Summarize',
    buildPrompt: (text) =>
      `Summarize the following text in 3-5 sentences. Keep the key facts and names.\n\nTEXT:\n${text}`,
  },
  keypoints: {
    label: 'Key points',
    buildPrompt: (text) =>
      `Extract the key points of the following text as a short bullet list (one point per line, starting with "- ").\n\nTEXT:\n${text}`,
  },
  rewriteFormal: {
    label: 'Rewrite · formal',
    buildPrompt: (text) =>
      `Rewrite the following text in a clear, formal, professional tone. Preserve all facts.\n\nTEXT:\n${text}`,
  },
  rewriteFriendly: {
    label: 'Rewrite · friendly',
    buildPrompt: (text) =>
      `Rewrite the following text in a warm, friendly, conversational tone. Preserve all facts.\n\nTEXT:\n${text}`,
  },
  ask: {
    label: 'Ask',
    buildPrompt: (text, question) =>
      `Answer the question using only the text below. If the text does not contain the answer, say so plainly.\n\nQUESTION: ${question}\n\nTEXT:\n${text}`,
  },
};

export function buildPrompt(taskId, text, question) {
  const task = TASKS[taskId];
  if (!task) throw new Error(`Unknown task: ${taskId}`);
  return task.buildPrompt(text, question);
}

/**
 * Run a task through the hybrid chain.
 *
 * @param {object} job { taskId, text, question? }
 * @param {object} backends
 * @param {{availability: () => Promise<string>, run: (prompt: string, onProgress?: Function) => Promise<string>}} backends.onDevice
 *        availability() resolves to 'available' | 'downloadable' | 'downloading' | 'unavailable'
 * @param {{configured: boolean, run: (prompt: string) => Promise<string>}} backends.cloud
 * @param {{run: (prompt: string, job: object) => Promise<string>}} backends.demo
 * @returns {Promise<{text: string, engine: 'on-device'|'cloud'|'demo', detail: string, attempts: Array}>}
 */
export async function runHybrid(job, backends, hooks = {}) {
  const prompt = buildPrompt(job.taskId, job.text, job.question);
  const attempts = [];
  const onAttempt = hooks.onAttempt || (() => {});

  // 1) On-device first.
  try {
    const availability = await backends.onDevice.availability();
    attempts.push({ engine: 'on-device', step: 'availability', result: availability });
    if (availability === 'available' || availability === 'downloadable' || availability === 'downloading') {
      onAttempt('on-device');
      const text = await backends.onDevice.run(prompt, hooks.onDownloadProgress);
      attempts.push({ engine: 'on-device', step: 'run', result: 'ok' });
      return {
        text,
        engine: 'on-device',
        detail:
          availability === 'available'
            ? 'Answered locally by Gemini Nano — nothing left this device.'
            : 'Gemini Nano was downloaded on-device, then answered locally.',
        attempts,
      };
    }
  } catch (err) {
    attempts.push({ engine: 'on-device', step: 'run', result: `error: ${err.message}` });
  }

  // 2) Cloud fallback via Firebase AI Logic.
  if (backends.cloud && backends.cloud.configured) {
    try {
      onAttempt('cloud');
      const text = await backends.cloud.run(prompt);
      attempts.push({ engine: 'cloud', step: 'run', result: 'ok' });
      return {
        text,
        engine: 'cloud',
        detail: 'On-device model unavailable — answered by Gemini in the cloud via Firebase AI Logic.',
        attempts,
      };
    } catch (err) {
      attempts.push({ engine: 'cloud', step: 'run', result: `error: ${err.message}` });
    }
  } else {
    attempts.push({ engine: 'cloud', step: 'run', result: 'skipped: Firebase not configured' });
  }

  // 3) Demo engine — keeps the flow testable without any credentials.
  onAttempt('demo');
  const text = await backends.demo.run(prompt, job);
  attempts.push({ engine: 'demo', step: 'run', result: 'ok' });
  return {
    text,
    engine: 'demo',
    detail:
      'Demo mode: no on-device model and no Firebase config detected, so a local extractive demo produced this. Add Firebase config to get real cloud answers.',
    attempts,
  };
}
