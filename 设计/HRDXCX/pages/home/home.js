const store = require('../../utils/store')
const recommender = require('../../utils/recommender')

Page({
  data: { weather: {}, profile: {}, itemCount: 0, today: null, occasion: '通勤' },
  onShow() {
    const state = store.getState()
    const todayKey = new Date().toISOString().slice(0, 10)
    const record = state.wearRecords.find(r => r.date === todayKey)
    this.setData({ weather: state.weather, profile: state.profile, itemCount: state.items.length, today: record })
  },
  quickRecommend() {
    const state = store.getState()
    const outfits = recommender.generate(state.items, { temp: state.weather.temp, weatherText: state.weather.text, occasion: this.data.occasion, preferences: state.profile.styles, feedback: state.feedback }, 1)
    if (!outfits.length) return wx.showToast({ title: '先补充更多衣物吧', icon: 'none' })
    wx.setStorageSync('dada_preview_outfit', outfits[0])
    wx.navigateTo({ url: '/pages/outfits/outfits?preview=1' })
  },
  go(e) { wx.navigateTo({ url: e.currentTarget.dataset.url }) }
})
