// 四组固定情境依次用于讲解、带练、独立练习、变式复测，第五组供补测。
export function lesson(minutes, models, title, lead, experiment, hint, recall, cases, solve) {
  const [id, ...also] = models.split(' ')
  const [index, to, prediction, yes, why, initial] = experiment
  const tasks = cases.map((args) => solve(...args))
  return {
    id,
    also,
    title,
    minutes,
    lead,
    experiment: { index, to, prediction, yes, why, initial },
    hint,
    recall,
    tasks,
  }
}
export const q = (prompt, ...parts) => ({ prompt, parts })
export const n = (x) => Number(x.toFixed(4))
export const choice = (label, answer, why, ...options) => [label, answer, why, options]
export const yn = (label, ok, why) => choice(label, ok ? '是' : '否', why, '是', '否')
export const grade = (raw, part) => {
  const [, target, , options] = part
  if (options) return raw === target
  const input = String(raw ?? '')
    .normalize('NFKC')
    .replace(/−/g, '-')
    .trim()
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\s*\/\s*[+-]?(?:\d+\.?\d*|\.\d+))?%?$/.test(input)) return false
  const [a, b = 1] = input.replace('%', '').split('/').map(Number)
  const value = a / b / (input.endsWith('%') ? 100 : 1)
  return Number.isFinite(value) && Math.abs(target - value) <= 0.005000001
}
export const pretty = (x) => (typeof x === 'number' ? n(x) : x)
export function result(task, answers = []) {
  const marks = task.parts.map((part, i) => grade(answers[i], part))
  return {
    marks,
    passed: marks.every(Boolean),
    score: marks.filter(Boolean).length,
    first: marks.indexOf(false),
  }
}
