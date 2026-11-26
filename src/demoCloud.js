// Demo backend: a tiny local extractive "model" used only when neither the
// on-device model nor a configured Firebase cloud model is reachable.
// It keeps the whole product flow (input → task → answer → history) testable
// with zero credentials. Its output is always labelled DEMO in the UI.

function sentences(text) {
  return (text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [text]).map((s) => s.trim()).filter(Boolean);
}

function score(sentence, allWords) {
  const words = sentence.toLowerCase().match(/[a-z0-9']+/g) || [];
  if (!words.length) return 0;
  let s = 0;
  for (const w of words) s += allWords.get(w) || 0;
  return s / Math.sqrt(words.length);
}

export const demoBackend = {
  async run(prompt, job) {
    const text = job.text || '';
    const list = sentences(text);
    const freq = new Map();
    for (const w of text.toLowerCase().match(/[a-z0-9']+/g) || []) freq.set(w, (freq.get(w) || 0) + 1);
    const ranked = [...list].sort((a, b) => score(b, freq) - score(a, freq));

    switch (job.taskId) {
      case 'summarize':
        return `[DEMO] ${ranked.slice(0, 3).join(' ')}`;
      case 'keypoints':
        return ranked.slice(0, 5).map((s) => `- ${s}`).join('\n') + '\n[DEMO extractive key points]';
      case 'rewriteFormal':
        return `[DEMO rewrite] ${list.join(' ')}`;
      case 'rewriteFriendly':
        return `[DEMO rewrite] ${list.join(' ')}`;
      case 'ask': {
        const q = (job.question || '').toLowerCase();
        const hit = ranked.find((s) => q.split(/\W+/).some((w) => w.length > 3 && s.toLowerCase().includes(w)));
        return hit ? `[DEMO] Closest passage: ${hit}` : '[DEMO] The text does not appear to contain that answer.';
      }
      default:
        return `[DEMO] ${ranked.slice(0, 2).join(' ')}`;
    }
  },
};
