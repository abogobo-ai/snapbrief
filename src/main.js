// SnapBrief UI wiring: status pills, task buttons, result rendering, history.

import { runHybrid, TASKS } from './hybridEngine.js';
import { onDeviceBackend } from './onDevice.js';
import { initFirebase, firebaseState, cloudBackend } from './firebase.js';
import { demoBackend } from './demoCloud.js';
import { saveHistory, listHistory } from './history.js';

const $ = (id) => document.getElementById(id);
const els = {
  text: $('input-text'),
  url: $('input-url'),
  fetch: $('btn-fetch'),
  question: $('input-question'),
  output: $('output'),
  badge: $('engine-badge'),
  detail: $('engine-detail'),
  latency: $('latency'),
  pillDevice: $('pill-device'),
  pillCloud: $('pill-cloud'),
  historyList: $('history-list'),
  historySource: $('history-source'),
};

const ENGINE_BADGES = {
  'on-device': ['on-device · Gemini Nano', 'badge-device'],
  cloud: ['cloud · Gemini via Firebase AI Logic', 'badge-cloud'],
  demo: ['demo mode', 'badge-demo'],
};

function setPill(el, text, kind) {
  el.textContent = text;
  el.className = `pill pill-${kind}`;
}

async function refreshStatus() {
  const availability = await onDeviceBackend.availability();
  if (availability === 'available') setPill(els.pillDevice, 'On-device: Gemini Nano ready', 'ok');
  else if (availability === 'downloadable' || availability === 'downloading')
    setPill(els.pillDevice, 'On-device: Gemini Nano downloadable', 'warn');
  else setPill(els.pillDevice, 'On-device: not available in this browser', 'off');

  if (firebaseState.configured) setPill(els.pillCloud, 'Cloud: Firebase AI Logic configured', 'ok');
  else setPill(els.pillCloud, 'Cloud: demo mode (no Firebase config)', 'warn');
}

function renderHistory(items) {
  if (!items.length) {
    els.historyList.innerHTML = '<li class="placeholder">Nothing yet — run your first task.</li>';
    return;
  }
  els.historyList.innerHTML = '';
  for (const item of items) {
    const li = document.createElement('li');
    const meta = document.createElement('div');
    meta.className = 'history-meta';
    meta.textContent = `${TASKS[item.taskId]?.label || item.taskId} · ${item.engine}`;
    const body = document.createElement('div');
    body.className = 'history-body';
    body.textContent = (item.result || '').slice(0, 220);
    li.append(meta, body);
    li.addEventListener('click', () => {
      els.output.textContent = item.result || '';
      els.detail.textContent = `From history · engine: ${item.engine}`;
    });
    els.historyList.appendChild(li);
  }
}

async function refreshHistory() {
  const items = await listHistory(20);
  renderHistory(items);
}

let running = false;
async function runTask(taskId) {
  if (running) return;
  const text = els.text.value.trim();
  if (!text) {
    els.output.innerHTML = '<p class="placeholder">Paste some text first.</p>';
    return;
  }
  if (taskId === 'ask' && !els.question.value.trim()) {
    els.output.innerHTML = '<p class="placeholder">Type a question in the question box for the Ask task.</p>';
    return;
  }
  running = true;
  document.querySelectorAll('[data-task]').forEach((b) => (b.disabled = true));
  els.badge.className = 'badge badge-idle';
  els.badge.textContent = 'working…';
  els.detail.textContent = '';
  els.latency.textContent = '';
  const started = performance.now();
  try {
    const result = await runHybrid(
      { taskId, text, question: els.question.value.trim() },
      { onDevice: onDeviceBackend, cloud: cloudBackend, demo: demoBackend },
      {
        onAttempt: (engine) => {
          els.badge.textContent = engine === 'on-device' ? 'trying on-device…' : `falling back: ${engine}…`;
        },
        onDownloadProgress: (loaded) => {
          els.badge.textContent = `downloading Gemini Nano… ${Math.round(loaded * 100)}%`;
        },
      },
    );
    const ms = Math.round(performance.now() - started);
    const [label, cls] = ENGINE_BADGES[result.engine];
    els.badge.className = `badge ${cls}`;
    els.badge.textContent = label;
    els.latency.textContent = `${ms} ms`;
    els.output.textContent = result.text;
    els.detail.textContent = result.detail;
    const source = await saveHistory({ taskId, engine: result.engine, input: text, result: result.text });
    els.historySource.textContent = source === 'firestore' ? 'Firestore' : 'local';
    els.historySource.className = `badge ${source === 'firestore' ? 'badge-cloud' : 'badge-idle'}`;
    await refreshHistory();
  } catch (err) {
    els.badge.className = 'badge badge-demo';
    els.badge.textContent = 'error';
    els.output.textContent = `Something went wrong: ${err.message}`;
  } finally {
    running = false;
    document.querySelectorAll('[data-task]').forEach((b) => (b.disabled = false));
  }
}

async function fetchUrl() {
  const url = els.url.value.trim();
  if (!url) return;
  els.fetch.disabled = true;
  els.fetch.textContent = 'Fetching…';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style, nav, footer, header').forEach((n) => n.remove());
    const text = (doc.body?.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) throw new Error('No readable text found on that page');
    els.text.value = text.slice(0, 20000);
  } catch (err) {
    els.detail.textContent = `Could not fetch that URL (${err.message}). Many sites block cross-origin reads — paste the text directly instead.`;
  } finally {
    els.fetch.disabled = false;
    els.fetch.textContent = 'Fetch';
  }
}

document.querySelectorAll('[data-task]').forEach((btn) => {
  btn.addEventListener('click', () => runTask(btn.dataset.task));
});
els.fetch.addEventListener('click', fetchUrl);

initFirebase();
refreshStatus();
refreshHistory();
