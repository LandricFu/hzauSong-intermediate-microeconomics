// node verify-study.js — 课时、题型、答案、图例和首次记录回归，不访问网络。
import assert from 'node:assert/strict'
import katex from 'katex'
import { all, days, find, level, completed, issues } from './src/study/path.js'
import { result, grade, pretty } from './src/study/lib.js'
import { lessons, compute } from './src/models.js'
import { guides } from './src/notes/index.js'

const tests = all.filter((x) => x.items),
  units = all.filter((x) => x.tasks)
assert.equal(units.length, 37)
assert.equal(tests.length, 7)
assert.equal(new Set(all.map((x) => x.key)).size, all.length)
let total = 0
const stems = new Set()
function checkTask(task) {
  assert(task.parts.length > 0)
  for (const s of [task.prompt, ...task.parts.map((p) => p[2])]) {
    assert.equal(s.split('$').length % 2, 1, s)
    for (const m of s.matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true })
    assert(!/undefined|NaN|Infinity/.test(s), s)
  }
  for (const [name, value, why, opts] of task.parts) {
    assert(name && why)
    if (opts) assert(opts.includes(value) && new Set(opts).size === opts.length)
    else assert(Number.isFinite(value))
    total++
  }
  const inputs = task.parts.map((p) => String(pretty(p[1])))
  assert(result(task, inputs).passed, task.prompt)
  assert(!result(task, []).passed)
}
for (const day of days)
  assert.equal(
    day.rows.reduce((s, t) => s + t.minutes, 0),
    450,
  )
for (const t of tests)
  for (const { task, id } of t.items) {
    assert(find(id)?.tasks, id)
    checkTask(task)
    for (const part of task.parts) if (part[4]) assert(find(part[4])?.tasks, part[4])
  }
for (const t of units) {
  const { id, experiment: e } = t
  assert(t.recallKey && t.recall && t.lead && t.hint)
  for (const k of [id, ...t.also]) assert(lessons[k] && guides[k], k)
  assert.equal(t.tasks.length, 5)
  assert(t.tasks[3].parts.at(-1)[0].startsWith('换个条件'))
  for (const task of t.tasks) {
    checkTask(task)
    assert(!stems.has(task.prompt), task.prompt)
    stems.add(task.prompt)
  }
  const params = lessons[id].params
  const initial = e.initial || params.map((p) => p.value)
  assert.notEqual(initial[e.index], e.to, id)
  for (const settings of [initial, initial.with(e.index, e.to)]) {
    for (const [i, p] of params.entries()) {
      const x = settings[i],
        u = (x - p.min) / p.step
      assert(x >= p.min && x <= p.max && Math.abs(u - Math.round(u)) < 1e-6, id)
    }
    const g = compute(id, settings)
    assert(!/NaN|Infinity/.test(JSON.stringify(g.results)))
  }
}
const values = (id, num = 0) => find(id).tasks[num].parts.map((p) => p[1])
assert.deepEqual(values('D08'), [4, 16, 32])
assert.deepEqual(values('C01'), values('D08'))
assert.deepEqual(values('C01', 1), [12, 48, 192])
assert.deepEqual(values('S02'), [8, 16, 4, -4, -2])
assert.deepEqual(values('S03'), [8, 24, 5, -3, -3])
assert.deepEqual(values('T03'), [240, 60, 300])
assert.deepEqual(values('U03'), [260, 14, 196, 64, 704])
assert.deepEqual(values('Q01'), [4, 16, -20])
assert.deepEqual(values('N06'), [30, 20, 1075])
for (let i = 0; i < 5; i++) {
  for (const id of ['S02', 'S03']) {
    const [a, delta, b, s, y] = values(id, i)
    const price = (id === 'S02' ? [4, 4, 9, 0.25, 2.25] : [4, 3, 2, 0.5, 3])[i]
    assert(Math.abs(s + y - (a / price - a)) < 1e-8)
    assert(Math.abs(b * price * 2 - 2 * a - delta) < 1e-8)
    const g = compute(id, [price, a * 2, 1])
    assert(Math.abs(g.results[0][1] - s) <= 0.005001)
  }
  const [x, ce] = values('U08', i)
  for (let j = 0; j <= 1000; j++) {
    const p = [0.5, 0.45, 0.55, 0.7, 0.3][i],
      z = j / 1000
    assert(ce + 1e-9 >= (19 + 9 * z) ** p * (15 - 5 * z) ** (1 - p) && x >= 0 && x <= 1)
  }
}
for (const s of ['1/2', '０.５', '50%']) assert(grade(s, ['比例', 0.5]))
for (const s of ['1/0', '0/0', '', 'Word', '1.2e4']) assert(!grade(s, ['数量', 0]))
const fail = { passed: false, first: 0 },
  ok = { passed: true }
const d = { 'C01:2': { first: fail, last: ok }, 'C01:3': { first: fail, last: ok } }
assert(completed(find('C01'), d))
assert(level(find('C01'), d).startsWith('L3'))
assert(issues(d).every((x) => x.fixed))
assert(issues({ start: { submitted: 1, answers: [null, null, ['5x+3y≤30', '5']] } }).length === 2)
console.log(
  '课程通过校验',
  days.map((x) => x.rows.length),
  '个单元，',
  stems.size,
  '套分层算例，',
  tests.flatMap((t) => t.items).length,
  '道整组题，合计',
  total,
  '小问（含演示）',
)

const assisted = { first: { passed: true, help: true }, last: ok }
assert(level(find('C01'), { 'C01:2': assisted, 'C01:3': assisted }).startsWith('L3'))
assert(level(find('C01'), { 'C01:2': assisted, 'C01:3': { first: ok, last: ok } }).startsWith('L4'))
