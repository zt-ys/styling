const store = require('./utils/store')

App({
  onLaunch() { store.bootstrap() },
  globalData: { appName: '搭搭' }
})
