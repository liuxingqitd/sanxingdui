import { access } from 'node:fs/promises';
import path from 'node:path';
import builder from 'electron-builder';

const site = path.resolve(process.argv[2] ?? '..');
const pages = ['index.html', 'styles.css', 'app.js'];
await Promise.all([...pages, 'assets'].map(name => access(path.join(site, name))));

await builder.build({
  targets: builder.Platform.MAC.createTarget('dmg', builder.Arch.arm64),
  publish: 'never',
  config: {
    appId: 'com.liuxingqi.sanxingdui.desktop',
    directories: { output: 'release' },
    files: ['main.cjs'],
    extraResources: [{
      from: site,
      to: 'exhibition',
      filter: [...pages, 'assets/*.{jpg,svg,mp4}'],
    }],
    electronDist: process.env.ELECTRON_DIST,
    mac: {
      icon: 'icon.png',
      category: 'public.app-category.education',
      identity: '-',
      hardenedRuntime: false,
    },
    dmg: {
      title: '三星堆',
      artifactName: '三星堆-${version}-${arch}.${ext}',
      contents: [
        { x: 140, y: 170, type: 'file' },
        { x: 400, y: 170, type: 'link', path: '/Applications' },
      ],
    },
  },
});
