const store = require('../../utils/store')
const slotEmoji = { '上装': '👕', '下装': '👖', '外套': '🧥', '鞋履': '👟', '包袋': '👜', '配饰': '🧢', '连体': '👗' }
Page({
  data: { image: '', analyzing: false, confidence: 0, categories: [], categoryDefs: [], categoryIndex: 0, seasons: [{name:'春',checked:true},{name:'夏',checked:false},{name:'秋',checked:true},{name:'冬',checked:false}], seasonChecked: ['春', '秋'], name: '', color: '', material: '', fit: '合身', styleText: '简约,休闲' },
  onLoad() { const defs = store.getState().categories; this.setData({ categoryDefs: defs, categories: defs.map(x => x.name) }) },
  choosePhoto() { wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['camera', 'album'], success: res => { const path = res.tempFiles[0].tempFilePath; this.setData({ image: path, analyzing: true }); setTimeout(() => this.mockAnalyze(path), 800) } }) },
  mockAnalyze() { this.setData({ analyzing: false, confidence: 86, categoryIndex: 0, name: '新录入的上装', color: '米白', material: '棉', fit: '合身', seasonChecked: ['春', '秋'], styleText: '简约,休闲' }); wx.showToast({ title: '识别完成，请确认', icon: 'none' }) },
  categoryChange(e) { this.setData({ categoryIndex: Number(e.detail.value) }) },
  seasonsChange(e) { const seasonChecked = e.detail.value; this.setData({ seasonChecked, seasons: this.data.seasons.map(x => ({ name: x.name, checked: seasonChecked.indexOf(x.name) >= 0 })) }) },
  field(e) { this.setData({ [e.currentTarget.dataset.key]: e.detail.value }) },
  save() {
    if (!this.data.name) return wx.showToast({ title: '请填写单品名称', icon: 'none' })
    const doSave = image => { const def = this.data.categoryDefs[this.data.categoryIndex]; const category = def.name; const item = { id: store.uid('item'), name: this.data.name, category, slot: def.slot, color: this.data.color || '未标记', material: this.data.material || '未标记', fit: this.data.fit, warmth: 2, seasons: this.data.seasonChecked, styles: this.data.styleText.split(/[,，]/).map(x => x.trim()).filter(Boolean), emoji: slotEmoji[def.slot] || '👚', image, status: '可穿', confidence: this.data.confidence }; store.update(s => s.items.unshift(item)); wx.showToast({ title: '已放入衣橱', icon: 'success' }); setTimeout(() => wx.navigateBack(), 500) }
    if (this.data.image) wx.saveFile({ tempFilePath: this.data.image, success: r => doSave(r.savedFilePath), fail: () => doSave(this.data.image) }); else doSave('')
  }
})
