const store = require('../../utils/store')
const recommender = require('../../utils/recommender')

Page({
  data: { occasions: ['通勤', '休闲', '约会', '运动'], occasion: '通勤', outfits: [], selected: 0, mode: 'collage', lockedIds: [], lockedMap: {}, weather: {}, profile: {}, disliked: false },
  onLoad(query) {
    const state = store.getState()
    this.setData({ weather: state.weather, profile: state.profile })
    if (query.preview) {
      const preview = wx.getStorageSync('dada_preview_outfit')
      if (preview) return this.setData({ outfits: [preview] })
    }
    this.generate()
  },
  chooseOccasion(e) { this.setData({ occasion: e.currentTarget.dataset.value }, () => this.generate()) },
  generate() {
    const state = store.getState()
    const outfits = recommender.generate(state.items, { temp: state.weather.temp, weatherText: state.weather.text, occasion: this.data.occasion, preferences: state.profile.styles, feedback: state.feedback, lockedIds: this.data.lockedIds }, 3)
    this.setData({ outfits, selected: 0, disliked: false })
  },
  selectCard(e) { this.setData({ selected: Number(e.currentTarget.dataset.index), disliked: false }) },
  setMode(e) { this.setData({ mode: e.currentTarget.dataset.mode }) },
  toggleLock(e) {
    const id = e.currentTarget.dataset.id
    const lockedIds = this.data.lockedIds.includes(id) ? this.data.lockedIds.filter(x => x !== id) : this.data.lockedIds.concat(id)
    const lockedMap = {}; lockedIds.forEach(x => { lockedMap[x] = true }); this.setData({ lockedIds, lockedMap })
  },
  feedback(e) {
    const type = e.currentTarget.dataset.type; const outfit = this.data.outfits[this.data.selected]; if (!outfit) return
    store.update(s => { outfit.itemIds.forEach(id => { s.feedback[id] = type }); if (type === 'favorite' && !s.favorites.includes(outfit.key)) { s.favorites.push(outfit.key); s.savedOutfits.push(outfit) } })
    if (type === 'dislike') this.setData({ disliked: true })
    wx.showToast({ title: type === 'favorite' ? '已收藏' : type === 'like' ? '越来越懂你了' : '已减少类似推荐', icon: 'none' })
  },
  record() {
    const outfit = this.data.outfits[this.data.selected]; if (!outfit) return
    const date = new Date().toISOString().slice(0, 10)
    store.update(s => { s.wearRecords = s.wearRecords.filter(r => r.date !== date); s.wearRecords.push({ id: store.uid('wear'), date, outfit, note: '' }) })
    wx.showToast({ title: '已记录今日穿搭', icon: 'success' })
  }
})
