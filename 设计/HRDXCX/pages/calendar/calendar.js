const store = require('../../utils/store')
Page({
  data: { year: 0, month: 0, weekdays: ['日','一','二','三','四','五','六'], days: [], records: [], selectedRecord: null, stats: { worn: 0, favorite: 0 } },
  onShow() { const now = new Date(); this.setData({ year: now.getFullYear(), month: now.getMonth() + 1 }); this.load() },
  load() { const state = store.getState(); const first = new Date(this.data.year, this.data.month - 1, 1).getDay(); const total = new Date(this.data.year, this.data.month, 0).getDate(); const days = Array(first).fill(null).concat(Array.from({ length: total }, (_, i) => { const day = i + 1; const date = `${this.data.year}-${String(this.data.month).padStart(2,'0')}-${String(day).padStart(2,'0')}`; const record = state.wearRecords.find(r => r.date === date); return { day, date, hasRecord: !!record, record } })); this.setData({ days, records: state.wearRecords, stats: { worn: state.wearRecords.length, favorite: state.savedOutfits.length } }) },
  shift(e) { let month = this.data.month + Number(e.currentTarget.dataset.delta), year = this.data.year; if (month < 1) { month = 12; year-- } if (month > 12) { month = 1; year++ } this.setData({ month, year }, () => this.load()) },
  select(e) { if (e.currentTarget.dataset.date) { const record = this.data.records.find(r => r.date === e.currentTarget.dataset.date); this.setData({ selectedRecord: record || null }) } },
  remove() { const id = this.data.selectedRecord.id; store.update(s => { s.wearRecords = s.wearRecords.filter(r => r.id !== id) }); this.setData({ selectedRecord: null }); this.load() }
})
