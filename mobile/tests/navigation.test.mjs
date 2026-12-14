import test from 'node:test';
import assert from 'node:assert/strict';
import { destination, siteRoot, dismissOverlay } from '../navigation.js';
import vm from 'node:vm';

const origin = siteRoot('https://sanxingdui-expo.vercel.app/');

test('展览内导航和外部 HTTPS 链接分开处理', () => {
  assert.equal(destination(origin, origin + '/#treasures'), 'site');
  assert.equal(destination(origin, 'https://www.sxd.cn/Guide?type=3'), 'browser');
  assert.equal(destination(origin, origin + '.other.test/'), 'browser');
  assert.equal(destination(origin, origin + ':8443/'), 'browser');
});

test('拒绝无效地址、带凭据的链接和自定义协议', () => {
  for (const url of ['file:///a', 'javascript:alert(1)', 'intent://a', 'http://example.org', 'https://user@example.org', 'bad']) {
    assert.equal(destination(origin, url), 'block');
    assert.throws(() => siteRoot(url));
  }
  assert.throws(() => siteRoot(origin + '/login'));
  assert.equal(siteRoot('http://127.0.0.1:4173/'), 'http://127.0.0.1:4173');
});

test('返回键按大图、文物详情、菜单的顺序关闭浮层', () => {
  const closed = [];
  const elements = new Map([
    ['#image-dialog[open]', { close: () => closed.push('image') }],
    ['#artifact-dialog[open]', { close: () => closed.push('detail') }],
    ['.menu-toggle[aria-expanded="true"]', { click: () => closed.push('menu') }]
  ]);
  const document = { querySelector: selector => elements.get(selector) };
  for (const selector of elements.keys()) {
    vm.runInNewContext(dismissOverlay, { document });
    elements.delete(selector);
  }
  assert.deepEqual(closed, ['image', 'detail', 'menu']);
});
