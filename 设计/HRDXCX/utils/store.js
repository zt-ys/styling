const KEY = 'dada_wardrobe_v1'

const seedItems = [
  { id: 'seed-1', name: '米白针织衫', category: '上装', slot: '上装', color: '米白', material: '针织', fit: '合身', warmth: 3, seasons: ['春', '秋', '冬'], styles: ['通勤', '简约'], emoji: '🧶', status: '可穿' },
  { id: 'seed-2', name: '深灰西装裤', category: '下装', slot: '下装', color: '深灰', material: '羊毛混纺', fit: '直筒', warmth: 3, seasons: ['春', '秋', '冬'], styles: ['通勤', '简约'], emoji: '👖', status: '可穿' },
  { id: 'seed-3', name: '白色运动鞋', category: '鞋履', slot: '鞋履', color: '白色', material: '皮革', fit: '标准', warmth: 2, seasons: ['春', '夏', '秋'], styles: ['休闲', '运动', '简约'], emoji: '👟', status: '可穿' },
  { id: 'seed-4', name: '燕麦色风衣', category: '外套', slot: '外套', color: '燕麦', material: '棉', fit: '宽松', warmth: 3, seasons: ['春', '秋'], styles: ['通勤', '简约'], emoji: '🧥', status: '可穿' },
  { id: 'seed-5', name: '黑色托特包', category: '包袋', slot: '包袋', color: '黑色', material: '皮革', fit: '中号', warmth: 1, seasons: ['春', '夏', '秋', '冬'], styles: ['通勤', '简约'], emoji: '👜', status: '可穿' },
  { id: 'seed-6', name: '海军蓝衬衫', category: '上装', slot: '上装', color: '海军蓝', material: '棉', fit: '宽松', warmth: 2, seasons: ['春', '夏', '秋'], styles: ['通勤', '休闲'], emoji: '👔', status: '可穿' },
  { id: 'seed-7', name: '卡其半身裙', category: '裙装', slot: '下装', color: '卡其', material: '棉', fit: 'A字', warmth: 2, seasons: ['春', '夏', '秋'], styles: ['约会', '休闲'], emoji: '👗', status: '可穿' },
  { id: 'seed-8', name: '棕色乐福鞋', category: '鞋履', slot: '鞋履', color: '棕色', material: '皮革', fit: '标准', warmth: 2, seasons: ['春', '秋'], styles: ['通勤', '约会'], emoji: '👞', status: '可穿' }
]

const defaultCategories = [
  { name: '上装', slot: '上装' }, { name: '下装', slot: '下装' }, { name: '裙装', slot: '下装' },
  { name: '连体', slot: '连体' }, { name: '外套', slot: '外套' }, { name: '鞋履', slot: '鞋履' },
  { name: '包袋', slot: '包袋' }, { name: '配饰', slot: '配饰' }
]

function initialState() {
  return {
    profile: { name: '衣橱主人', city: '上海', height: 168, body: '匀称', skin: '自然', avatar: { face: 2, hair: 1, tone: 2, build: 2 }, avatarMode: 'photo', avatarGenerated: false, avatarPhotos: { front: '', side: '', face: '' }, styles: ['简约', '通勤'], avoidColors: [] },
    items: seedItems, categories: defaultCategories,
    favorites: [], feedback: {}, wearRecords: [], savedOutfits: [],
    weather: { city: '上海', temp: 23, low: 18, high: 26, text: '多云', icon: '⛅', updatedAt: Date.now() }
  }
}

function bootstrap() {
  const state = wx.getStorageSync(KEY)
  if (!state) return wx.setStorageSync(KEY, initialState())
  let changed = false
  if (!state.categories) { state.categories = defaultCategories; changed = true }
  if (!state.categories.some(c => c.name === '裙装')) { state.categories.splice(2, 0, { name: '裙装', slot: '下装' }); changed = true }
  state.items.forEach(item => { if (!item.slot) { const def = state.categories.find(c => c.name === item.category); item.slot = def ? def.slot : item.category; changed = true } })
  if (changed) wx.setStorageSync(KEY, state)
}
function getState() { bootstrap(); return wx.getStorageSync(KEY) }
function setState(next) { wx.setStorageSync(KEY, next); return next }
function update(fn) { const state = getState(); fn(state); return setState(state) }
function uid(prefix) { return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}` }

module.exports = { getState, setState, update, uid, initialState }
