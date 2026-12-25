import { guides } from './notes/index.js'
import cards from './course.json' with { type: 'json' }
import { lessons } from './models.js'
export const chapterNames = {
  M: '数学基础',
  P: '偏好与效用',
  D: '消费者选择',
  S: '收入效应与替代效应',
  R: '显示偏好',
  E: '禀赋与劳动供给',
  T: '跨期选择',
  U: '不确定性与风险',
  W: '消费者福利',
  A: '市场需求与弹性',
  F: '生产技术',
  C: '成本最小化',
  B: '利润最大化',
  Q: '厂商与行业供给',
  N: '垄断与定价',
}
export const chapters = Object.keys(chapterNames)
export const book = cards.map((c, i) => ({ ...c, ...lessons[c.id], index: i, chapter: c.id[0] }))
export const byID = Object.fromEntries(book.map((c) => [c.id, c]))
const aliases = {
  D03: 'Marshall 马歇尔 预算线 切点 柯布道格拉斯 C-D CD',
  D04: '完全互补 完全替代 列昂惕夫 Leontief',
  D08: '希克斯 Hicks Shephard 谢泼德 支出函数',
  S02: '希克斯 蛋糕 补偿',
  S03: '斯勒茨基 斯卢茨基 补偿',
  U03: '确定等值 CE RP 风险贴水 保险',
  W03: '补偿变化 等价变化 CS',
  A01: '横向加总 折点',
  Q01: '停产 关门 AVC',
  N03: 'DWL 帕累托',
  N06: '分群定价 差别定价',
}
const normalize = (x) => x.toLowerCase().replace(/[\s、，·–—-]/g, '')
const tokens = (x) =>
  new Set(Array.from(normalize(x).matchAll(/[a-z0-9]+|(?=([\u4e00-\u9fff]{2}))/g), (m) => m[1] || m[0]))
const corpus = book.map((c) => {
  const name = normalize([c.id, c.title, c.name, c.en, aliases[c.id] || ''].join(' '))
  const text = normalize(
    [
      name,
      chapterNames[c.chapter],
      c.ask,
      c.core,
      c.formulas,
      c.pitfalls,
      ...guides[c.id].terms.flatMap((t) => [t.term, t.english]),
    ].join(' '),
  )
  return { c, name, text, keys: tokens(text), titles: tokens(name) }
})
export function lookup(query) {
  const z = normalize(query),
    words = tokens(query)
  if (!z) return book
  return corpus
    .map(({ c, name, text, keys, titles }) => {
      let score = name.includes(z) ? 100 : text.includes(z) ? 45 : 0
      for (const w of words) score += titles.has(w) ? 8 : keys.has(w) ? 2 : 0
      return { c, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c)
}
