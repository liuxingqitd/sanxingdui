const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp } = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { _electron: electron } = require('playwright-core');

test('离线展览、资料链接和重启后的主题', async () => {
  const profile = await mkdtemp(path.join(os.tmpdir(), 'sanxingdui-test-'));
  const executablePath = path.resolve(process.env.APP_PATH || 'release/mac-arm64/三星堆.app',
    'Contents/MacOS/三星堆');
  const launch = () => electron.launch({ executablePath, args: [`--user-data-dir=${profile}`] });
  const app = await launch();
  let theme;
  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(8000);
    await page.context().setOffline(true);
    await page.reload();
    assert.match(page.url(), /^file:.*\/exhibition\/index.html$/);
    assert.match(await page.title(), /三星堆/);
    assert.equal(await page.evaluate(() => typeof require), 'undefined');
    const photos = page.locator('.artifact img');
    assert.equal(await photos.count(), 5);
    await photos.evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    })));
    if (await page.locator('#hero-video').count()) {
      await page.locator('#hero-video').evaluate(video => video.play());
      await page.waitForFunction(() => document.querySelector('video').currentTime > 0.1);
      await page.locator('.hero-video-toggle').click();
      assert.ok(await page.locator('video').evaluate(video => video.paused));
    }
    await page.locator('[data-year="2023"]').click();
    assert.equal(await page.locator('.history-year').innerText(), '2023');
    await page.locator('[data-filter="gold"]').click();
    assert.equal(await page.locator('.artifact:not([hidden])').count(), 2);
    await page.locator('[data-artifact="staff"]').first().click();
    assert.equal(await page.locator('#dialog-title').innerText(), '金杖');
    await page.locator('.dialog-image').click();
    await page.locator('#full-image').evaluate(image => image.decode());
    await page.keyboard.press('Escape');
    await page.locator('#image-dialog').waitFor({ state: 'hidden' });
    await page.keyboard.press('Escape');
    await page.locator('#artifact-dialog').waitFor({ state: 'hidden' });
    await app.evaluate(({ shell }) => {
      globalThis.links = [];
      shell.openExternal = async url => { globalThis.links.push(url); };
    });
    await page.locator('.header-link').click();
    assert.ok(await page.evaluate(() => window.open('https://example.org/') === null));
    assert.deepEqual(await app.evaluate(() => globalThis.links), ['https://www.sxd.cn/']);
    assert.equal(app.windows().length, 1);
    await page.locator('.theme-toggle').click();
    theme = await page.locator('html').getAttribute('data-theme');
    assert.ok(['light', 'dark'].includes(theme));
  } finally {
    await app.close();
  }

  const reopened = await launch();
  try {
    const page = await reopened.firstWindow();
    await page.waitForLoadState();
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
  } finally {
    await reopened.close();
  }
});
