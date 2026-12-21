# 三星堆 Mac 客户端

```mermaid
flowchart LR
  A[公开展览文件] --> B[Electron 应用]
  B --> C[DMG 安装包]
  C --> D[Mac 应用程序]
  D --> E[离线浏览展览]
  D --> F[用系统浏览器打开资料链接]
```

面向 Apple 芯片 Mac。展览随安装包更新，浏览时无需启动服务器。只打包首页、脚本、样式和展览图片与视频。保留网站的明暗主题、时间轴、文物筛选和大图。公开版没有登录和留言。链接仅允许展览引用的 HTTPS 网站。

## 构建与验收

在 Mac 上安装 Node.js 22.12 或更新版本，在 `desktop` 目录运行以下命令。默认使用仓库根目录的静态网站。

```sh
npm ci --ignore-scripts
npm run dmg
npm test
```

本次带首页视频的版本使用公开展览提交 `d2100e0735982d9e801408f6ce853a6fd9d76bf2`。要复现这个版本，可在本仓库执行以下命令，或直接把已有公开展览目录作为参数传入。

```sh
git fetch https://github.com/liuxingqitd/sanxingdui.git refs/pull/2/head
site="$(mktemp -d)"
git -C .. archive d2100e0735982d9e801408f6ce853a6fd9d76bf2 index.html app.js styles.css assets | tar -x -C "$site"
npm run dmg -- "$site"
npm test
```

输出在 `release/`。双击 DMG，把“三星堆”拖到“应用程序”，推出磁盘后启动。此包使用本机临时签名，未做 Apple 公证。

验收时检查首页媒体、切换年份、按材质筛选、打开文物和大图、重启后保留主题，并确认退出后可独立启动。自动化测试使用单独的临时用户目录。
