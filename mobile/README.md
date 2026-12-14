# 三星堆 Android

应用通过 Expo 和 Android WebView 打开[三星堆公开展览](https://sanxingdui-expo.vercel.app)。首次加载需要联网。无需账号，页面不提供留言，也不连接数据库。网页更新后，重新打开应用即可加载新版本。

## Expo Go 预览

使用 Node.js 22 和支持 SDK 56 的 [Expo Go 安卓版](https://expo.dev/go?sdkVersion=56&platform=android&device=true)。在仓库根目录执行以下命令。

```sh
cd mobile
npm ci
npm start
```

手机与电脑连到同一局域网，在 Expo Go 扫描终端二维码。已启动 Android 模拟器时，可在终端按 `a`。切换站点时，可在启动或构建前设置 `EXPO_PUBLIC_SITE_URL`，填写完整的 HTTPS 根地址。该值会打包进应用，请勿放入密钥。

## 构建和检查

在 `mobile/` 中运行以下命令。

```sh
npm test
npm run export:android
```

本地构建需要 JDK 17、Android SDK 36 和已配置的 `ANDROID_HOME`。用 Expo 生成原生项目，再构建 ARM64 预览包。

```sh
npx expo prebuild --platform android
cd android
NODE_ENV=production ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

该流程使用 Expo 模板的调试签名，仅用于安装预览。也可在 `mobile/` 中执行 `npx eas-cli build --platform android --profile preview`，由已登录的 Expo 账号生成内部测试 APK。

## 验收

- 关闭开发服务器后，安装包仍能直接进入公开展览。首页视频可暂停，系统启用减少动态效果时默认不自动播放。
- 从首页进入文物列表，筛选材质，打开详情和大图。按返回键依次关闭大图和详情，再返回上一页。菜单打开时，返回键先关闭菜单。
- 切换明暗主题，重启后确认保留。博物馆和图片来源等外部链接交给系统浏览器。
- 无法加载网页时，恢复网络后点击“重新加载”。

对外发布网页只需要仓库根目录的 `index.html`、`app.js`、`styles.css` 和 `assets/`。Vercel 项目为 `sanxingdui-expo`，与带账户功能的旧站点独立。

## 测试 Expo 热更新

使用 [Expo 项目](https://expo.dev/accounts/liuxingqi/projects/sanxingdui-android) 的 `preview` 通道。1.0.0 未包含更新模块，先安装一次 1.0.1 测试包。这个测试包内置青绿色，首次联网启动会在后台下载新配色。等下载完成，彻底关闭应用再打开，首页按钮变为朱砂红，浏览器里的展览仍为青绿色。

要测试下一次更新，修改 `theme.js` 中的颜色，在 `mobile/` 下使用有该项目发布权限的 Expo 账号执行下列命令。更新会发给使用同一运行时版本的 Android 预览包。

```sh
npm test
npx eas-cli update --channel preview --platform android --environment preview --message "修改展览主题色"
```

本地预览包与 EAS 构建均使用 `preview`。原生依赖或原生配置发生变化时，先改 `app.json` 的 `version`、递增 `android.versionCode`，再构建安装包。运行时版本跟随 `version`，避免旧包收到需要新原生模块的更新。
