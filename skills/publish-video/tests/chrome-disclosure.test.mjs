import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const reference = readFileSync(new URL('../references/chrome-steps.md', import.meta.url), 'utf8');
const youtube = reference.split('## YouTube\n')[1].split('## 视频号\n')[0];
const snippet = youtube.match(/```js\n([\s\S]*?)```/)[1];
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

function mockDialog({ hidden = false, missing = false } = {}) {
  const state = { audience: false, choice: null, opened: !hidden };
  const dialog = {
    querySelector(selector) {
      if (selector === '#toggle-button') return { click: () => { state.opened = true; } };
      if (selector.includes('VIDEO_MADE_FOR_KIDS_NOT_MFK')) {
        return { click: () => { state.audience = true; } };
      }
      const choice = selector.endsWith("_YES']") ? true : selector.endsWith("_NO']") ? false : null;
      if (missing || choice === null) return null;
      return { offsetWidth: state.opened ? 1 : 0, click: () => { state.choice = choice; } };
    },
  };
  return { state, document: { querySelector: () => dialog } };
}

function fill(document, plan) {
  return new AsyncFunction('document', 'setTimeout', 'AI_GENERATED', snippet)(
    document, callback => callback(), plan,
  );
}

for (const plan of [true, false]) {
  test(`YouTube example selects the PLAN value ${plan}`, async () => {
    const { document, state } = mockDialog({ hidden: true });
    await fill(document, plan);
    assert.deepEqual(state, { audience: true, choice: plan, opened: true });
  });
}

test('YouTube example refuses to guess when the planned choice is unavailable', async () => {
  const { document, state } = mockDialog({ missing: true });
  await assert.rejects(fill(document, false), /找不到预期/);
  assert.equal(state.choice, null);
});

test('YouTube example rejects a string boolean without touching the form', async () => {
  const { document, state } = mockDialog({ hidden: true });
  await assert.rejects(fill(document, 'false'), /必须是布尔值/);
  assert.deepEqual(state, { audience: false, choice: null, opened: false });
});
