const sessionOrigins = {
  develop: 'http://127.0.0.1:8787',
  trial: '',
  release: '',
}

const sessionPath = '/api/wechat/session'
const requestTimeout = 8000
const verificationInterval = 60000

let verified = null
let pending = null

function validSession(session) {
  return session
    && typeof session.token === 'string'
    && session.token.length > 0
    && Number.isSafeInteger(session.expiresAt)
    && session.expiresAt > Date.now()
}

function readSession(key) {
  try {
    return wx.getStorageSync(key)
  } catch {
    return null
  }
}

function rememberSession(key, session) {
  verified = { key, session, verifyAfter: Date.now() + verificationInterval }

  try {
    wx.setStorageSync(key, session)
  } catch {
    // The current process can still use the session when storage is unavailable.
  }

  return session
}

function forgetSession(key) {
  if (verified && verified.key === key) verified = null

  try {
    wx.removeStorageSync(key)
  } catch {
    // Continue with a fresh login even when storage is unavailable.
  }
}

function request(origin, options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: origin + sessionPath,
      timeout: requestTimeout,
      ...options,
      success: resolve,
      fail: reject,
    })
  })
}

function getLoginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      timeout: requestTimeout,
      success: ({ code }) => resolve(code),
      fail: reject,
    })
  })
}

async function synchronizeSession(origin, key) {
  const cached = verified && verified.key === key ? verified.session : readSession(key)

  if (validSession(cached)) {
    const response = await request(origin, {
      method: 'GET',
      header: { Authorization: 'Bearer ' + cached.token },
    })

    if (response.statusCode === 200) {
      const session = { token: cached.token, expiresAt: response.data && response.data.expiresAt }
      return validSession(session) ? rememberSession(key, session) : null
    }

    if (response.statusCode !== 401) return null

    forgetSession(key)
  }

  const code = await getLoginCode()
  if (typeof code !== 'string' || !code) return null

  const response = await request(origin, {
    method: 'POST',
    header: { 'content-type': 'application/json' },
    data: { code },
  })
  if (response.statusCode !== 200 || !response.data) return null

  const { token, expiresAt } = response.data
  const session = { token, expiresAt }
  return validSession(session) ? rememberSession(key, session) : null
}

function ensureSession() {
  let app
  try {
    app = wx.getAccountInfoSync().miniProgram
  } catch {
    return Promise.resolve(null)
  }

  const origin = app && sessionOrigins[app.envVersion]
  if (typeof origin !== 'string' || !origin || !app.appId
      || (app.envVersion !== 'develop' && !origin.startsWith('https://'))) {
    return Promise.resolve(null)
  }

  const key = 'wechat-session:' + app.appId + ':' + origin
  if (pending && pending.key === key) return pending.promise
  if (verified && verified.key === key && verified.verifyAfter > Date.now()
      && validSession(verified.session)) {
    return Promise.resolve(verified.session)
  }

  const attempt = { key }
  attempt.promise = synchronizeSession(origin, key).catch(() => null).finally(() => {
    if (pending === attempt) pending = null
  })
  pending = attempt
  return attempt.promise
}

module.exports = { ensureSession }
