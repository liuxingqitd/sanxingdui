const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('node:path');

const sources = new Set([
  'https://www.sxd.cn', 'https://museum.shu.edu.cn', 'https://m.ccdi.gov.cn',
  'https://artsandculture.google.com', 'https://commons.wikimedia.org',
  'https://creativecommons.org',
]);

function openExhibition() {
  const win = new BrowserWindow({
    width: 1320, height: 880, minWidth: 720, minHeight: 540,
    title: '三星堆', backgroundColor: '#f4f3ed', show: false,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => {
    const link = URL.parse(url);
    if (link?.protocol === 'https:' && sources.has(link.origin) && !link.username && !link.password) {
      shell.openExternal(link.href).catch(console.error);
    }
    return { action: 'deny' };
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(process.resourcesPath, 'exhibition', 'index.html'));
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: '三星堆', submenu: [
      { role: 'about', label: '关于三星堆' }, { type: 'separator' },
      { role: 'hide', label: '隐藏三星堆' }, { role: 'hideOthers', label: '隐藏其他应用' },
      { role: 'unhide', label: '全部显示' }, { type: 'separator' },
      { role: 'quit', label: '退出三星堆' },
    ] },
    { label: '编辑', submenu: [
      { role: 'copy', label: '拷贝' }, { role: 'selectAll', label: '全选' },
    ] },
    { label: '显示', submenu: [
      { role: 'resetZoom', label: '实际大小' }, { role: 'zoomIn', label: '放大' },
      { role: 'zoomOut', label: '缩小' }, { role: 'togglefullscreen', label: '切换全屏' },
    ] },
    { label: '窗口', submenu: [
      { role: 'minimize', label: '最小化' }, { role: 'zoom', label: '缩放' },
      { role: 'close', label: '关闭窗口' },
    ] },
  ]));
  openExhibition();
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) openExhibition();
  });
});
