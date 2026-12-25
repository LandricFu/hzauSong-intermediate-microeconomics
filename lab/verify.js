import assert from 'node:assert/strict'
import fs from 'node:fs'
import katex from 'katex'
import { guides } from './src/notes/index.js'
import { lessons, compute } from './src/models.js'
import { checks } from './src/checks.js'
const cards = JSON.parse(fs.readFileSync('src/course.json', 'utf8')),
  ids = cards.map((c) => c.id)
let count = 0
assert.equal(cards.length, 90)
assert.deepEqual(Object.keys(lessons).sort(), ids.slice().sort())
assert.deepEqual(Object.keys(checks).sort(), ids.slice().sort())
function cartesian(arr) {
  return arr.reduce((args, axis) => args.flatMap((a) => axis.map((x) => [...a, x])), [[]])
}
for (const c of cards) {
  const { id } = c,
    l = lessons[id]
  assert.equal(checks[id].length, 4)
  assert(c.core.length && c.title && c.prerequisites, id)
  assert(c.prerequisites.every((p) => ids.includes(p)))
  for (const values of cartesian(
    l.params.map((t) => [...new Set(t.labels ? t.labels.map((_, i) => i) : [t.min, t.value, t.max])]),
  )) {
    const g = compute(id, values),
      who = id + ' ' + values
    assert(g.read && g.formula && g.steps && g.results.length >= 2, who)
    assert(
      !/NaN|Infinity|undefined/.test(JSON.stringify([g.results, g.read, g.formula, g.steps])) &&
        g.results.every((row) => typeof row[1] === 'string' || Number.isFinite(row[1])),
      who,
    )
    if (g.bars.length)
      assert(
        g.bars.every((d) => Number.isFinite(d.value)),
        who,
      )
    else {
      assert(g.lines.length && g.X > g.x0 && g.Y > g.y0, who)
      for (const line of g.lines)
        assert(
          line.points.some(([a, b]) => Number.isFinite(a + b)),
          who,
        )
      for (const { x, y } of g.dots)
        assert(
          x >= g.x0 - 0.0001 && x <= g.X + 0.0001 && y >= g.y0 - 0.0001 && y <= g.Y + 0.0001,
          who + ' ' + x + ' ' + y,
        )
    }
    count++
  }
}
const tests = [
  ['D03', undefined, ['(5, 5)', 5]],
  ['D03', [100, 20, 10, 0.5], ['(2.5, 5)', 3.54]],
  ['D08', [4, 4, 1, 0], ['(2, 8)', 16]],
  ['D04', [0, 2, 10, 5], ['(5, 10)', 10]],
  ['D05', [12, 3, 3, 4], ['(4, 0)', 12]],
  ['D05', [16, 3, 3, 4], ['(4, 1)', 12]],
  ['S03', undefined, [-1.875, -1.875, -3.75]],
  ['S02', undefined, [-2.5, -1.25, -3.75]],
  ['S06', undefined, [20, 25, 5]],
  ['T03', undefined, [1200, '(600, 450)', 400]],
  ['U03', undefined, [196, 64, 704]],
  ['W03', undefined, [29.29, 41.42]],
  ['A01', [6, 5], ['(14, 0)', 14]],
  ['C01', undefined, ['(20, 80)', 480]],
  ['B04', undefined, [-16.67, -18.52, -35.19]],
  ['B05', undefined, [40, 50, 1200]],
  ['Q02', [10], ['(0, 3)', 3, 61]],
  ['Q04', undefined, [500, 1000, 50]],
  ['N01', undefined, [30, 60, 900]],
  ['N03', undefined, [30, 60, 450]],
  ['N06', [5], ['(26.67, 21.67)', 1058.33]],
  ['N06', [0], ['(23.33, 23.33)', 1008.33]],
  ['N06', [10], ['(30, 20)', 1075]],
]
for (const [id, params, expected] of tests)
  assert.deepEqual(
    compute(id, params).results.map((r) => r[1]),
    expected,
    id,
  )
console.log(
  cards.length +
    ' lessons, ' +
    count +
    ' parameter states, ' +
    tests.length +
    ' numerical examples passed',
)

assert.deepEqual(Object.keys(guides).sort(), ids.slice().sort())
let terms = 0, steps = 0, expressions = 0
function checkEquation(id, expr, block) {
  assert(expr && !expr.includes('$'), id + ' 公式分隔符异常 ' + expr)
  try {
    katex.renderToString(expr, {
      displayMode: block, output: 'mathml', trust: false, maxSize: 12, maxExpand: 400
    })
  } catch (e) {
    throw Error(id + ' ' + expr + ' ' + e.message)
  }
  expressions++
}
function checkCopy(id, text) {
  assert(text?.trim(), id + ' 缺少讲解')
  const parts = text.split('$')
  assert(parts.length % 2 === 1, id + ' 未闭合公式 ' + text)
  parts.forEach((s,i) => {
    if (i % 2) checkEquation(id,s,false)
    else assert(!s.includes('\\'), id + ' 公式未排版 ' + s)
  })
}
for (const [id, guide] of Object.entries(guides)) {
  checkCopy(id, guide.aim)
  checkCopy(id, guide.check)
  assert(guide.terms.length >= 4 && guide.steps.length >= 4, id + ' 内容缺失')
  assert.equal(new Set(guide.terms.map(t => t.term)).size, guide.terms.length)
  assert.equal(new Set(guide.steps.map(s => s.title)).size, guide.steps.length)
  for (const t of guide.terms) {
    assert(t.term && t.english, id)
    checkCopy(id,t.meaning)
    terms++
  }
  for (const step of guide.steps) {
    assert(step.title && step.formulas.length, id + ' ' + step.title)
    checkCopy(id,step.why)
    for (const eq of step.formulas) checkEquation(id,eq,true)
    steps++
  }
}
console.log(ids.length + ' 个模型，' + terms + ' 条术语释义，' + steps + ' 步推导，' + expressions + ' 处数学排版通过')
