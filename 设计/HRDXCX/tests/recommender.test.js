const assert = require('assert')
const { seasonFor, eligible, generate } = require('../utils/recommender')

assert.strictEqual(seasonFor(5), '冬')
assert.strictEqual(seasonFor(30), '夏')
const items = [
  { id: 'a', category: '上装', color: '白色', seasons: ['夏'], styles: ['休闲'], status: '可穿' },
  { id: 'b', category: '下装', color: '黑色', seasons: ['夏'], styles: ['休闲'], status: '可穿' },
  { id: 'c', category: '鞋履', color: '白色', seasons: ['夏'], styles: ['休闲'], status: '可穿' },
  { id: 'd', category: '上装', color: '红色', seasons: ['夏'], styles: ['休闲'], status: '清洗中' },
  { id: 'e', category: '外套', color: '黑色', seasons: ['冬'], status: '可穿' }
]
assert.deepStrictEqual(eligible(items, { temp: 30 }).map(i => i.id), ['a', 'b', 'c'])
const outfits = generate(items, { temp: 30, occasion: '休闲', preferences: ['休闲'], feedback: {}, lockedIds: ['a'] }, 1)
assert.strictEqual(outfits.length, 1)
assert.ok(outfits[0].itemIds.includes('a'))
assert.ok(!outfits[0].itemIds.includes('d'))
const customSkirt = items.concat({ id: 'f', category: '半身裙', slot: '下装', color: '卡其', seasons: ['夏'], styles: ['休闲'], status: '可穿' })
const skirtOutfits = generate(customSkirt.filter(i => i.id !== 'b'), { temp: 30, occasion: '休闲', preferences: ['休闲'], feedback: {}, lockedIds: ['f'] }, 1)
assert.ok(skirtOutfits[0].itemIds.includes('f'))
console.log('Recommendation tests passed')
