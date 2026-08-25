const slots = ['上装', '下装', '鞋履']
const neutral = ['白色', '米白', '黑色', '深灰', '灰色', '卡其', '燕麦', '棕色', '海军蓝']

function seasonFor(temp) {
  if (temp <= 10) return '冬'
  if (temp <= 20) return '秋'
  if (temp >= 29) return '夏'
  return '春'
}

function eligible(items, ctx) {
  const season = seasonFor(ctx.temp)
  return items.filter(item => item.status === '可穿' && (!item.seasons || item.seasons.includes(season)))
}

function compatibility(items, occasion, preferences, feedback) {
  let score = 50
  const colors = items.map(i => i.color)
  const colorful = colors.filter(c => !neutral.includes(c)).length
  if (colorful <= 1) score += 16
  items.forEach(item => {
    if ((item.styles || []).includes(occasion)) score += 9
    if ((item.styles || []).some(s => preferences.includes(s))) score += 5
    const fb = feedback[item.id]
    if (fb === 'like') score += 7
    if (fb === 'dislike') score -= 12
  })
  return score + Math.random() * 8
}

function itemSlot(item) { return item.slot || item.category }
function pick(candidates, slot, locked) {
  const fixed = locked.find(i => itemSlot(i) === slot)
  if (fixed) return fixed
  const list = candidates.filter(i => itemSlot(i) === slot)
  return list[Math.floor(Math.random() * list.length)]
}

function generate(items, context, count = 3) {
  const candidates = eligible(items, context)
  const locked = items.filter(i => (context.lockedIds || []).includes(i.id))
  const results = []
  for (let i = 0; i < count * 5 && results.length < count; i += 1) {
    const chosen = slots.map(slot => pick(candidates, slot, locked)).filter(Boolean)
    candidates.filter(c => ['外套', '包袋', '配饰'].includes(itemSlot(c))).forEach(extra => {
      if (Math.random() > .72 && !chosen.some(x => itemSlot(x) === itemSlot(extra))) chosen.push(extra)
    })
    if (chosen.length < 2) continue
    const key = chosen.map(x => x.id).sort().join('|')
    if (results.some(r => r.key === key)) continue
    const score = Math.round(compatibility(chosen, context.occasion, context.preferences || [], context.feedback || {}))
    results.push({
      id: `outfit-${Date.now()}-${i}`, key, itemIds: chosen.map(x => x.id), items: chosen, score,
      reason: `${context.weatherText || '当前天气'} ${context.temp}℃，${chosen[0].color}与${chosen[1].color}干净协调，适合${context.occasion}。`,
      range: `${context.temp - 3}–${context.temp + 3}℃`, occasion: context.occasion
    })
  }
  return results.sort((a, b) => b.score - a.score)
}

module.exports = { seasonFor, eligible, generate, compatibility }
