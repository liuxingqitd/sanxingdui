const { ensureSession } = require('./auth')

App({
  onShow() {
    this.ensureSession()
  },

  ensureSession,
})
