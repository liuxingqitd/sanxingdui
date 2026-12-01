import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { createServer } from './server.mjs'

const require = createRequire(import.meta.url)
const appId = 'wx0000000000000001'

test('微信凭证交换、令牌验签、独立 AppID 和会话过期', async t => {
  let now = 1_800_000_000_000
  let requests = 0
  const usedCodes = new Set()
  const appSecret = 'test-app-secret'
  const sessionSecret = 'a'.repeat(48)
  const fetchImpl = async (url, { signal }) => {
    requests++
    const requestUrl = new URL(url)
    assert.equal(requestUrl.origin, 'https://api.weixin.qq.com')
    assert.equal(requestUrl.pathname, '/sns/jscode2session')
    assert.equal(requestUrl.searchParams.get('secret'), appSecret)
    assert.equal(requestUrl.searchParams.get('grant_type'), 'authorization_code')
    assert.ok(signal instanceof AbortSignal)
    const code = requestUrl.searchParams.get('js_code')
    if (code === 'unavailable') throw new Error('upstream unavailable')
    if (code === 'limited') return Response.json({ errcode: 45011 })
    if (usedCodes.has(code)) return Response.json({ errcode: 40163 })
    usedCodes.add(code)
    return Response.json({ openid: 'wechat-open-id', session_key: 'wechat-session-key' })
  }

  const start = async id => {
    const server = createServer({ appId: id, appSecret, sessionSecret, fetchImpl, now: () => now })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    t.after(() => new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
    }))
    return 'http://127.0.0.1:' + server.address().port + '/api/wechat/session'
  }
  const endpoint = await start(appId)
  const post = data => fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const verify = (url, token) => fetch(url, { headers: { Authorization: 'Bearer ' + token } })

  assert.equal((await post({ code: '' })).status, 400)
  assert.equal(requests, 0)

  const first = await post({ code: 'one-use-code' })
  assert.equal(first.status, 200)
  const session = await first.json()
  assert.deepEqual(Object.keys(session).sort(), ['expiresAt', 'token'])
  assert.ok(session.expiresAt > now)
  for (const value of [appSecret, 'wechat-open-id', 'wechat-session-key']) {
    assert.ok(!session.token.includes(value))
  }

  const confirmed = await verify(endpoint, session.token)
  assert.equal(confirmed.status, 200)
  assert.deepEqual(await confirmed.json(), { expiresAt: session.expiresAt })
  now++
  const renewed = await (await post({ code: 'another-one-use-code' })).json()
  assert.notEqual(renewed.token, session.token)
  assert.equal(renewed.token.split('.')[1], session.token.split('.')[1])
  assert.equal((await verify(endpoint, session.token + 'x')).status, 401)
  const otherEndpoint = await start('wx0000000000000002')
  assert.equal((await verify(otherEndpoint, session.token)).status, 401)
  assert.equal((await post({ code: 'one-use-code' })).status, 401)
  assert.equal((await post({ code: 'limited' })).status, 429)
  assert.ok([502, 503].includes((await post({ code: 'unavailable' })).status))

  now = session.expiresAt
  assert.equal((await verify(endpoint, session.token)).status, 401)
})

test('小程序静默启动、并发登录合并、无效缓存续期和网络失败重试', async t => {
  const authPath = require.resolve('./miniprogram/auth.js')
  const appPath = require.resolve('./miniprogram/app.js')
  t.after(() => {
    delete require.cache[authPath]
    delete require.cache[appPath]
    delete globalThis.wx
    delete globalThis.App
  })

  const stored = new Map()
  const traffic = []
  let config = { appId, envVersion: 'develop' }
  let codeCount = 0
  let serverStatus = 200
  let unavailable = false
  const nextSession = () => ({ token: 'server-issued-token-' + codeCount, expiresAt: Date.now() + 86_400_000 })

  globalThis.wx = {
    getAccountInfoSync: () => ({ miniProgram: config }),
    getStorageSync: key => stored.get(key),
    setStorageSync: (key, value) => stored.set(key, value),
    removeStorageSync: key => stored.delete(key),
    login({ success }) {
      queueMicrotask(() => success({ code: 'simulated-code-' + ++codeCount }))
    },
    request(request) {
      traffic.push(request)
      queueMicrotask(() => {
        if (unavailable) {
          request.fail({ errMsg: 'request:fail' })
          return
        }
        const statusCode = request.method === 'GET' ? serverStatus : 200
        const data = request.method === 'GET' ? { expiresAt: nextSession().expiresAt } : nextSession()
        request.success({ statusCode, data })
      })
    },
  }

  let app
  globalThis.App = definition => { app = definition }
  require(appPath)
  app.onShow()
  const [one, two] = await Promise.all([app.ensureSession(), app.ensureSession()])
  assert.deepEqual(one, two)
  assert.match(one.token, /server-issued-token/)
  assert.equal(codeCount, 1)
  assert.deepEqual(traffic.map(item => item.method), ['POST'])
  assert.deepEqual(traffic[0].data, { code: 'simulated-code-1' })

  delete require.cache[authPath]
  serverStatus = 401
  const auth = require(authPath)
  const second = await auth.ensureSession()
  assert.notEqual(second.token, one.token)
  assert.deepEqual(traffic.map(item => item.method), ['POST', 'GET', 'POST'])
  assert.equal(traffic[1].header.Authorization, 'Bearer ' + one.token)
  assert.equal(traffic[2].data.code, 'simulated-code-2')

  delete require.cache[authPath]
  unavailable = true
  const retry = require(authPath)
  assert.equal(await retry.ensureSession(), null)
  unavailable = false
  serverStatus = 200
  assert.equal((await retry.ensureSession()).token, second.token)
  assert.equal(codeCount, 2)

  delete require.cache[authPath]
  config = { ...config, envVersion: 'release' }
  const before = traffic.length
  assert.equal(await require(authPath).ensureSession(), null)
  assert.equal(traffic.length, before)
})
