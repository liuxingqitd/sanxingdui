import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const sessionPath = '/api/wechat/session';
const sessionDuration = 7 * 24 * 60 * 60 * 1000;
const bodyLimit = 1024;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(response, status, data, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(data));
}

async function readCode(request) {
  const mediaType = request.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
  if (mediaType !== 'application/json') {
    throw new HttpError(415, '登录请求需要使用 JSON。');
  }
  if (Number(request.headers['content-length']) > bodyLimit) {
    throw new HttpError(413, '登录请求过大。');
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > bodyLimit) {
      throw new HttpError(413, '登录请求过大。');
    }
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, '登录请求格式错误。');
  }
  const code = body?.code;
  if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(code)) {
    throw new HttpError(400, '缺少有效的微信登录凭证。');
  }
  return code;
}

async function exchangeCode({ appId, appSecret, code, fetchImpl }) {
  const url = new URL('https://api.weixin.qq.com/sns/jscode2session');
  url.search = new URLSearchParams({
    appid: appId,
    secret: appSecret,
    js_code: code,
    grant_type: 'authorization_code',
  });

  let data;
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 429 || response.status === 503) {
      throw new HttpError(response.status, '微信登录暂时不可用，请稍后重试。');
    }
    if (!response.ok) {
      throw new HttpError(502, '暂时无法完成微信登录。');
    }
    data = await response.json();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, '暂时无法完成微信登录。');
  }

  switch (data?.errcode) {
    case 40029:
    case 40163:
      throw new HttpError(401, '微信登录凭证已失效，请重试。');
    case 45009:
    case 45011:
      throw new HttpError(429, '微信登录请求过于频繁，请稍后重试。');
    case 40226:
      throw new HttpError(403, '微信暂时限制了此次登录。');
    case -1:
      throw new HttpError(503, '微信登录暂时不可用，请稍后重试。');
    case 0:
    case undefined:
      if (typeof data?.openid === 'string' && data.openid.trim() && data.openid.length <= 128) {
        return data.openid;
      }
      break;
  }
  throw new HttpError(502, '暂时无法完成微信登录。');
}

export function createServer({
  appId = process.env.WECHAT_APP_ID,
  appSecret = process.env.WECHAT_APP_SECRET,
  sessionSecret = process.env.WECHAT_SESSION_SECRET,
  fetchImpl = globalThis.fetch,
  now = Date.now,
} = {}) {
  if (!/^wx[0-9a-f]{16}$/.test(appId)) {
    throw new Error('请配置有效的 WECHAT_APP_ID。');
  }
  if (typeof appSecret !== 'string' || !appSecret.trim()) {
    throw new Error('请在服务端配置 WECHAT_APP_SECRET。');
  }
  if (typeof sessionSecret !== 'string' || Buffer.byteLength(sessionSecret) < 32) {
    throw new Error('请配置至少 32 字节的 WECHAT_SESSION_SECRET。');
  }

  function digest(purpose, payload) {
    return createHmac('sha256', sessionSecret)
      .update(purpose).update('\0').update(appId).update('\0').update(payload)
      .digest('base64url');
  }

  function issueSession(openId) {
    const expiresAt = now() + sessionDuration;
    const subject = digest('wechat-subject', openId);
    const body = `v1.${subject}.${expiresAt}`;
    return { token: `${body}.${digest('wechat-session', body)}`, expiresAt };
  }

  function verifySession(authorization) {
    const match = /^Bearer +(v1\.[A-Za-z0-9_-]{43}\.(\d{1,16}))\.([A-Za-z0-9_-]{43})$/i.exec(authorization ?? '');
    if (!match) return null;
    const [, body, encodedExpiry, signature] = match;
    const expected = digest('wechat-session', body);
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const expiresAt = Number(encodedExpiry);
    return Number.isSafeInteger(expiresAt) && expiresAt > now() ? { expiresAt } : null;
  }

  return createHttpServer({ headersTimeout: 10_000, requestTimeout: 10_000 }, async (request, response) => {
    try {
      if (request.url !== sessionPath) {
        return sendJson(response, 404, { error: '接口不存在。' });
      }
      if (request.method === 'GET') {
        const session = verifySession(request.headers.authorization);
        if (!session) {
          return sendJson(response, 401, { error: '登录会话无效或已过期。' }, {
            'WWW-Authenticate': 'Bearer',
          });
        }
        return sendJson(response, 200, session);
      }
      if (request.method !== 'POST') {
        return sendJson(response, 405, { error: '请求方法不受支持。' }, { Allow: 'GET, POST' });
      }

      const code = await readCode(request);
      const openId = await exchangeCode({ appId, appSecret, code, fetchImpl });
      return sendJson(response, 200, issueSession(openId));
    } catch (error) {
      request.resume();
      if (response.destroyed || response.headersSent) return;
      if (error instanceof HttpError) {
        return sendJson(response, error.status, { error: error.message });
      }
      return sendJson(response, 500, { error: '暂时无法完成微信登录。' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const host = process.env.HOST || '127.0.0.1';
    const port = Number(process.env.PORT || 8787);
    const server = createServer();
    server.on('error', () => {
      console.error('小程序登录服务启动失败。');
      process.exitCode = 1;
    });
    server.listen(port, host, () => {
      console.log(`小程序登录服务已启动，监听端口 ${server.address().port}。`);
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
