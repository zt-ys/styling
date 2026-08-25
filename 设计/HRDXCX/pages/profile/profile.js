const store = require('../../utils/store')
Page({
  data: { profile: {}, styleOptions: [], bodyOptions: ['纤细', '匀称', '健壮', '丰盈'], skinOptions: ['白皙', '自然', '小麦', '深色'], bodyIndex: 1, skinIndex: 1, saved: false, generating: false, uploadCount: 0 },
  onLoad() { const profile = store.getState().profile; profile.avatarPhotos = profile.avatarPhotos || { front: '', side: '', face: '' }; profile.avatarMode = profile.avatarMode || 'manual'; const values = ['简约', '通勤', '休闲', '约会', '运动', '复古']; this.setData({ profile, uploadCount: Object.values(profile.avatarPhotos).filter(Boolean).length, styleOptions: values.map(x => ({ name:x, active:profile.styles.indexOf(x)>=0 })), bodyIndex: Math.max(0, this.data.bodyOptions.indexOf(profile.body)), skinIndex: Math.max(0, this.data.skinOptions.indexOf(profile.skin)) }) },
  setMode(e) { this.setData({ 'profile.avatarMode': e.currentTarget.dataset.mode }) },
  choosePhoto(e) {
    const type = e.currentTarget.dataset.type
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['camera', 'album'], sizeType: ['compressed'], success: res => {
      const tempFilePath = res.tempFiles[0].tempFilePath
      wx.saveFile({ tempFilePath, success: saved => this.persistPhoto(type, saved.savedFilePath), fail: () => this.persistPhoto(type, tempFilePath) })
    } })
  },
  persistPhoto(type, path) {
    const oldPath = this.data.profile.avatarPhotos[type]
    if (oldPath && oldPath.indexOf('wxfile://') === 0) wx.removeSavedFile({ filePath: oldPath })
    this.setData({ [`profile.avatarPhotos.${type}`]: path, 'profile.avatarGenerated': false }, () => {
      this.setData({ uploadCount: Object.values(this.data.profile.avatarPhotos).filter(Boolean).length })
      store.update(s => { s.profile = this.data.profile })
      wx.showToast({ title: '照片已安全保存', icon: 'success' })
    })
  },
  generateAvatar() {
    if (this.data.uploadCount < 3) return wx.showToast({ title: '请先添加三张照片', icon: 'none' })
    this.setData({ generating: true })
    setTimeout(() => {
      this.setData({ generating: false, 'profile.avatarGenerated': true })
      store.update(s => { s.profile = this.data.profile })
      wx.showToast({ title: '数字形象已建立', icon: 'success' })
    }, 1600)
  },
  field(e) { this.setData({ [`profile.${e.currentTarget.dataset.key}`]: e.detail.value }) },
  bodyChange(e) { const bodyIndex = Number(e.detail.value); this.setData({ bodyIndex, 'profile.body': this.data.bodyOptions[bodyIndex] }) },
  skinChange(e) { const skinIndex = Number(e.detail.value); this.setData({ skinIndex, 'profile.skin': this.data.skinOptions[skinIndex] }) },
  changeAvatar(e) { const key = e.currentTarget.dataset.key; const avatar = Object.assign({}, this.data.profile.avatar); avatar[key] = (avatar[key] % 3) + 1; this.setData({ 'profile.avatar': avatar }) },
  toggleStyle(e) { const value = e.currentTarget.dataset.value; const styles = this.data.profile.styles.indexOf(value) >= 0 ? this.data.profile.styles.filter(x => x !== value) : this.data.profile.styles.concat(value); this.setData({ 'profile.styles': styles, styleOptions: this.data.styleOptions.map(x => ({ name:x.name, active:styles.indexOf(x.name)>=0 })) }) },
  save() { store.update(s => { s.profile = this.data.profile; s.weather.city = this.data.profile.city }); this.setData({ saved: true }); wx.showToast({ title: '形象已保存', icon: 'success' }) },
  clearAvatar() { wx.showModal({ title: '删除个人形象？', content: '三张真人照片和数字形象都会从本机删除，衣橱不受影响。', success: res => { if (res.confirm) { const photos = this.data.profile.avatarPhotos || {}; Object.keys(photos).forEach(k => { if (photos[k] && photos[k].indexOf('wxfile://') === 0) wx.removeSavedFile({ filePath: photos[k] }) }); store.update(s => { s.profile.avatar = { face: 1, hair: 1, tone: 2, build: 2 }; s.profile.avatarPhotos = { front: '', side: '', face: '' }; s.profile.avatarGenerated = false }); this.onLoad(); wx.showToast({ title: '个人形象已删除', icon: 'none' }) } } }) },
  resetAll() { wx.showModal({ title: '注销并清除全部数据？', content: '衣物、真人照片、形象、收藏和穿搭记录都将被删除，此操作无法恢复。', confirmColor: '#b45f57', success: res => { if (res.confirm) { const photos = this.data.profile.avatarPhotos || {}; Object.keys(photos).forEach(k => { if (photos[k] && photos[k].indexOf('wxfile://') === 0) wx.removeSavedFile({ filePath: photos[k] }) }); store.setState(store.initialState()); this.onLoad(); wx.showToast({ title: '数据已清除', icon: 'none' }) } } }) }
})
