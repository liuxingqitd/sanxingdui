import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { applyTheme, light, dark } from '../theme.js';
import { observePage } from '../navigation.js';

test('应用注入明暗配色后仍能报告网页当前主题', () => {
  let css;
  let state;
  const document = {
    createElement: tag => { assert.equal(tag, 'style'); return {}; },
    head: { appendChild: style => { css = style.textContent; } },
    documentElement: { dataset: { theme: 'dark' } },
    querySelector: () => null
  };
  vm.runInNewContext(applyTheme + observePage, {
    document,
    MutationObserver: class { observe() {} },
    window: { ReactNativeWebView: { postMessage: message => { state = JSON.parse(message); } } }
  });
  assert.deepEqual(state, { dark: true, overlay: false });
  assert.match(css, /prefers-color-scheme: dark/);
  for (const palette of [light, dark]) {
    assert.ok(css.includes(`--bg:${palette.bg};`));
    assert.ok(css.includes(`--accent:${palette.accent};`));
  }
});
