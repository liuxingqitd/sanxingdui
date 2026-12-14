export function siteRoot(value) {
  const url = new URL(value);
  const local = url.protocol === 'http:' && url.hostname === '127.0.0.1';
  if ((!local && url.protocol !== 'https:') || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('请填写网站的 HTTPS 根地址。本地调试可用 http://127.0.0.1:4173');
  }
  return url.origin;
}

export function destination(origin, value) {
  try {
    const url = new URL(value);
    if (url.username || url.password) return 'block';
    if (url.origin === origin && ['https:', 'http:'].includes(url.protocol)) return 'site';
    if (url.protocol === 'https:') return 'browser';
  } catch {
    return 'block';
  }
  return 'block';
}

// 让系统返回键先关闭当前浮层，避免从大图直接退出展览。
export const observePage = `
  (function () {
    function report() {
      const overlay = document.querySelector('#image-dialog[open]') ||
        document.querySelector('#artifact-dialog[open]') ||
        document.querySelector('.menu-toggle[aria-expanded="true"]');
      window.ReactNativeWebView.postMessage(JSON.stringify({
        overlay: Boolean(overlay),
        dark: document.documentElement.dataset.theme === 'dark' ||
          (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches)
      }));
    }
    new MutationObserver(report).observe(document.documentElement, {
      subtree: true, attributes: true, attributeFilter: ['open', 'aria-expanded', 'data-theme']
    });
    report();
  })();
  true;
`;

export const dismissOverlay = `
  (function () {
    const dialog = document.querySelector('#image-dialog[open]') ||
      document.querySelector('#artifact-dialog[open]');
    if (dialog) dialog.close();
    else document.querySelector('.menu-toggle[aria-expanded="true"]')?.click();
  })();
  true;
`;
