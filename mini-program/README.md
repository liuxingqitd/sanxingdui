# 三星堆展览小程序

以微信小程序原生组件呈现三星堆公开展览。包含古蜀介绍、考古时间轴、五件代表文物的筛选与详情、可缩放的文物大图、青铜神树专题、未解之谜和资料来源。展览文字与图片随包提供，打开后无需连接展览网站。

## 开发与测试

1. 在微信开发者工具中导入本目录。使用游客模式进行本地开发，或选择「测试号」，填入已绑定到微信账号的小程序测试 AppID。
2. 点击「编译」。可从首页进入文物区，按材质筛选，打开文物详情并双指缩放大图。也可以切换考古年份和明暗主题。
3. 使用测试 AppID 的项目可点击「预览」生成二维码。[微信小程序测试号](https://developers.weixin.qq.com/miniprogram/dev/devtools/sandbox.html)

测试 AppID 可以写在 Git 忽略的 `project.private.config.json` 中。展览使用包内照片，打开时会在后台尝试建立微信会话。

## 静默登录

小程序启动或回到前台时会检查应用会话。首次登录或会话失效时，客户端通过 `wx.login` 获取一次性凭证。服务端向微信交换身份并签发有效期为 7 天的会话令牌。展览在离线或登录服务不可用时仍可浏览。[微信小程序登录流程](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/login.html)

### 本地联调

在本目录创建 `.env.wechat.local`，配置如下变量。这个文件被 Git 忽略，权限设为 `0600`。

| 变量 | 用途 |
| --- | --- |
| `WECHAT_APP_ID` | 与微信开发者工具当前项目一致的测试 AppID |
| `WECHAT_APP_SECRET` | 该测试号的 AppSecret，仅配置在服务端 |
| `WECHAT_SESSION_SECRET` | 服务端会话签名密钥，使用至少 32 字节的随机值。切换密钥会使现有会话失效 |

```sh
node --env-file=.env.wechat.local server.mjs
node --test test.mjs
```

默认服务地址为 `http://127.0.0.1:8787`。开发者工具使用测试 AppID 编译。本机 HTTP 联调需要在「详情 → 本地设置」下临时勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」。结束本地联调后可恢复校验。

`POST /api/wechat/session` 接收微信一次性凭证并返回应用令牌和过期时间。`GET /api/wechat/session` 用 `Authorization: Bearer <token>` 校验应用令牌，失效时返回 401。AppSecret、OpenID 原值及微信会话密钥保留在服务端处理流程中。

### 真机预览与正式环境

在可访问的 HTTPS 域名下运行 Node.js 22 服务，并在微信后台将域名配置为 `request` 合法域名。将该地址填入 `miniprogram/auth.js` 中的 `sessionOrigins.trial` 或 `sessionOrigins.release`。地址为空时，对应环境直接进入展览。当前静默登录会话用于小程序，网页版继续使用自己的账号。

## 内容维护

- `miniprogram/pages/exhibition/content.js` 包含展览文字、史料出处和摄影署名。
- `miniprogram/assets/` 存放五张经过压缩的展览照片，保留原有摄影署名和许可信息。
- 小程序中可复制博物馆官网、史料、原图和许可链接。

展览内容沿用免登录的公开版本。[三星堆公开展览](https://liuxingqitd.github.io/sanxingdui/)
