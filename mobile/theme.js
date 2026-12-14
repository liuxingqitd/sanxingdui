export const light = {
  bg: '#fff4e7', surface: '#f7e5cf', ink: '#49231d', muted: '#805548',
  line: '#e6cbb4', accent: '#a32d22', 'button-ink': '#fff9ee',
  header: 'rgba(255,244,231,.96)', 'image-bg': '#341b17'
};

export const dark = {
  bg: '#271817', surface: '#362220', ink: '#ffe6d6', muted: '#dab4a1',
  line: '#60413b', accent: '#ffab85', 'button-ink': '#3a150d',
  header: 'rgba(39,24,23,.96)', 'image-bg': '#1b100f'
};

function variables(palette) {
  return Object.entries(palette).map(([key, value]) => `--${key}:${value};`).join('');
}

// 只覆盖应用内的配色，主题切换和本地偏好仍由展览页管理。
const css = `
  :root { ${variables(light)} }
  :root[data-theme=dark] { ${variables(dark)} }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme=light]) { ${variables(dark)} }
  }
  :root .primary:hover { background: var(--accent) !important; }
  .artifact-open, .image-close { background: var(--bg); color: var(--ink); }
`;

export const applyTheme = `
  (function () {
    const style = document.createElement('style');
    style.textContent = ${JSON.stringify(css)};
    document.head.appendChild(style);
  })();
`;
