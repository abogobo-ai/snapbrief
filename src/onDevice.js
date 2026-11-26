// On-device backend: Gemini Nano through the Chrome Prompt API.
//
// Chrome exposes the built-in model as the global `LanguageModel`
// (older builds: `window.ai.languageModel`). Everything runs locally in the
// browser — no network, no cost, and the user's text never leaves the device.

function getPromptApi() {
  if (typeof LanguageModel !== 'undefined') return LanguageModel;
  if (typeof window !== 'undefined' && window.ai && window.ai.languageModel) {
    return window.ai.languageModel;
  }
  return null;
}

export const onDeviceBackend = {
  /** 'available' | 'downloadable' | 'downloading' | 'unavailable' */
  async availability() {
    const api = getPromptApi();
    if (!api) return 'unavailable';
    try {
      const status = await api.availability();
      // Normalize older/newer status spellings.
      if (status === 'readily') return 'available';
      if (status === 'after-download') return 'downloadable';
      if (status === 'available' || status === 'downloadable' || status === 'downloading') return status;
      return 'unavailable';
    } catch {
      return 'unavailable';
    }
  },

  async run(prompt, onDownloadProgress) {
    const api = getPromptApi();
    if (!api) throw new Error('Prompt API not present in this browser');
    const session = await api.create({
      systemPrompt:
        'You are SnapBrief, a concise reading assistant. Answer directly and accurately, in the same language as the user text unless asked otherwise.',
      monitor(m) {
        if (onDownloadProgress && typeof m.addEventListener === 'function') {
          m.addEventListener('downloadprogress', (e) => onDownloadProgress(e.loaded));
        }
      },
    });
    try {
      return await session.prompt(prompt);
    } finally {
      if (typeof session.destroy === 'function') session.destroy();
    }
  },
};
