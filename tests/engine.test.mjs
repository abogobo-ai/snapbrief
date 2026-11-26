import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runHybrid, buildPrompt } from '../src/hybridEngine.js';
import { demoBackend } from '../src/demoCloud.js';

const job = { taskId: 'summarize', text: 'Cats sleep a lot. Dogs bark. Birds fly south in winter.' };

function fakeOnDevice(availability, runImpl) {
  return {
    availability: async () => availability,
    run: runImpl || (async () => 'ON-DEVICE ANSWER'),
  };
}
const cloudOn = { configured: true, run: async () => 'CLOUD ANSWER' };
const cloudOff = { configured: false, run: async () => 'SHOULD NOT RUN' };

test('on-device wins when available', async () => {
  const r = await runHybrid(job, { onDevice: fakeOnDevice('available'), cloud: cloudOn, demo: demoBackend });
  assert.equal(r.engine, 'on-device');
  assert.equal(r.text, 'ON-DEVICE ANSWER');
});

test('falls back to cloud when on-device unavailable', async () => {
  const r = await runHybrid(job, { onDevice: fakeOnDevice('unavailable'), cloud: cloudOn, demo: demoBackend });
  assert.equal(r.engine, 'cloud');
  assert.equal(r.text, 'CLOUD ANSWER');
});

test('falls back to cloud when on-device errors', async () => {
  const failing = fakeOnDevice('available', async () => {
    throw new Error('nano exploded');
  });
  const r = await runHybrid(job, { onDevice: failing, cloud: cloudOn, demo: demoBackend });
  assert.equal(r.engine, 'cloud');
  assert.ok(r.attempts.some((a) => a.result.includes('nano exploded')));
});

test('demo mode when nothing is configured', async () => {
  const r = await runHybrid(job, { onDevice: fakeOnDevice('unavailable'), cloud: cloudOff, demo: demoBackend });
  assert.equal(r.engine, 'demo');
  assert.match(r.text, /\[DEMO\]/);
});

test('demo ask finds a relevant passage', async () => {
  const r = await runHybrid(
    { taskId: 'ask', text: job.text, question: 'Where do birds fly?' },
    { onDevice: fakeOnDevice('unavailable'), cloud: cloudOff, demo: demoBackend },
  );
  assert.equal(r.engine, 'demo');
  assert.match(r.text, /Birds fly/);
});

test('buildPrompt includes the question for ask', () => {
  const p = buildPrompt('ask', 'Some text.', 'Why?');
  assert.match(p, /Why\?/);
  assert.match(p, /Some text\./);
});

test('buildPrompt rejects unknown tasks', () => {
  assert.throws(() => buildPrompt('nope', 'x'), /Unknown task/);
});
