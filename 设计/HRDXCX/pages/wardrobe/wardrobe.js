const store = require('../../utils/store')
Page({
  data: { categories: ['全部'], categoryDefs: [], category: '全部', keyword: '', items: [], visible: [], countText: '', showCategoryManager: false, newCategory: '' },
  onShow() { this.load() },
  load() { const state = store.getState(); this.setData({ items: state.items, categoryDefs: state.categories, categories: ['全部'].concat(state.categories.map(x => x.name)) }, () => this.filter()) },
  chooseCategory(e) { this.setData({ category: e.currentTarget.dataset.value }, () => this.filter()) },
  search(e) { this.setData({ keyword: e.detail.value }, () => this.filter()) },
  filter() { const { items, category, keyword } = this.data; const visible = items.filter(i => (category === '全部' || i.category === category) && (!keyword || `${i.name}${i.color}${i.material}`.includes(keyword))); this.setData({ visible, countText: `${visible.length} 件单品` }) },
  add() { wx.navigateTo({ url: '/pages/add-item/add-item' }) },
  openCategoryManager() { this.setData({ showCategoryManager: true }) },
  noop() {},
  closeCategoryManager() { this.setData({ showCategoryManager: false, newCategory: '' }) },
  newCategoryInput(e) { this.setData({ newCategory: e.detail.value.trim() }) },
  addCategory() {
    const name = this.data.newCategory
    if (!name) return wx.showToast({ title: '请输入分类名称', icon: 'none' })
    if (name === '全部' || this.data.categoryDefs.some(x => x.name === name)) return wx.showToast({ title: '这个分类已经存在', icon: 'none' })
    store.update(s => { s.categories.push({ name, slot: name }) })
    this.setData({ newCategory: '' }); this.load(); wx.showToast({ title: '分类已添加', icon: 'success' })
  },
  renameCategory(e) {
    const oldName = e.currentTarget.dataset.name
    wx.showModal({ title: '修改分类名称', editable: true, placeholderText: oldName, content: oldName, success: res => {
      if (!res.confirm) return
      const name = (res.content || '').trim()
      if (!name || name === '全部') return wx.showToast({ title: '请输入有效名称', icon: 'none' })
      if (this.data.categoryDefs.some(x => x.name === name && x.name !== oldName)) return wx.showToast({ title: '这个分类已经存在', icon: 'none' })
      store.update(s => { const def = s.categories.find(x => x.name === oldName); if (def) def.name = name; s.items.forEach(item => { if (item.category === oldName) item.category = name }) })
      this.setData({ category: this.data.category === oldName ? name : this.data.category }); this.load(); wx.showToast({ title: '分类名称已更新', icon: 'success' })
    } })
  },
  toggleStatus(e) { const id = e.currentTarget.dataset.id; store.update(s => { const item = s.items.find(i => i.id === id); item.status = item.status === '可穿' ? '清洗中' : '可穿' }); this.load(); wx.showToast({ title: '状态已更新', icon: 'none' }) },
  remove(e) { const id = e.currentTarget.dataset.id; wx.showModal({ title: '删除这件单品？', content: '删除后无法恢复。', success: res => { if (res.confirm) { store.update(s => { s.items = s.items.filter(i => i.id !== id) }); this.load() } } }) }
})
