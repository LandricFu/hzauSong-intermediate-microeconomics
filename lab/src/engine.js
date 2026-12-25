export const lessons = {}
export const green = '#00784f',
  orange = '#e76913',
  blue = '#416ca6',
  gray = '#667880',
  pale = '#72b995'
export const n = (x) =>
  typeof x === 'number'
    ? Math.abs(x) > 1e-9 && Math.abs(x) < 0.01
      ? +x.toPrecision(2)
      : +x.toFixed(2)
    : x
export const pair = (x, y) => '(' + n(x) + ', ' + n(y) + ')'
export const pct = (x) => n(x * 100) + '%'
export const clip = (x, l, h) => Math.max(l, Math.min(h, x))
export const param = (label, value, min, max, step = 1) => ({ label, value, min, max, step })
export const select = (label, ...labels) => ({ ...param(label, 0, 0, labels.length - 1), labels })
export const span = (low, high, k = 280) =>
  Array.from({ length: k + 1 }, (_, i) => low + ((high - low) * i) / k)
export function lesson(id, name, en, ask, tip, params, draw) {
  if (lessons[id]) throw Error(id)
  lessons[id] = { id, name, en, ask, tip, params, draw }
}
export function compute(id, values = lessons[id].params.map((c) => c.value)) {
  const graph = { lines: [], dots: [], areas: [], bars: [], items: [], x0: 0, y0: 0 }
  const key = (name, color, kind, dash = false) => {
    if (name && !graph.items.some((a) => a.name === name)) graph.items.push({ name, color, kind, dash })
  }
  const scene = {
    axes(x, y, X, Y, x0 = 0, y0 = 0) {
      Object.assign(graph, { x, y, X, Y, x0, y0 })
    },
    line(name, points, c = green, dash = false) {
      graph.lines.push({ points, c, dash })
      key(name, c, 'line', dash)
    },
    fn(name, f, c = green, dash = false, a = graph.x0, b = graph.X) {
      scene.line(
        name,
        span(a, b).map((x) => [x, f(x)]),
        c,
        dash,
      )
    },
    dot(x, y, label = '', c = green, guides = true, title = '') {
      graph.dots.push({ x, y, label, c, guides })
      key(title, c, 'point')
    },
    fill(points, c = orange, name = '') {
      graph.areas.push({ points, c })
      key(name, c, 'fill')
    },
    band(a, b, top, bottom = () => 0, c = green, name = '') {
      scene.fill(
        [...span(a, b).map((x) => [x, top(x)]), ...span(b, a).map((x) => [x, bottom(x)])],
        c,
        name,
      )
    },
    bars(...bars) {
      graph.bars = bars.map(([name, value, c = green]) => ({ name, value, c }))
    },
    finish(results, read, formula, steps, format = n) {
      graph.results = Object.entries(results).map(([label, v]) => [label, format(v)])
      Object.assign(graph, { read, formula, steps })
    },
  }
  lessons[id].draw(scene, ...values)
  return graph
}
export const income = param('收入 m', 100, 20, 180, 5),
  px = param('商品 1 价格 p₁', 10, 2, 26),
  py = param('商品 2 价格 p₂', 10, 2, 26),
  weight = param('偏好权重 α', 0.5, 0.1, 0.9, 0.05)
export function budget(s, m, p, q, alpha = 0.5, opts = {}) {
  const x = (alpha * m) / p,
    y = ((1 - alpha) * m) / q,
    u = x ** alpha * y ** (1 - alpha),
    X = m / p,
    Y = m / q
  s.axes(
    opts.x || 'x₁',
    opts.y || 'x₂',
    Math.max(12, 6 * Math.ceil(X / 5.7)),
    Math.max(12, 6 * Math.ceil(Y / 5.7)),
  )
  const curve = (t, k = 1) => y * k * (x / t) ** (alpha / (1 - alpha))
  s.fn(opts.curve || '无差异曲线', (t) => curve(t), green, false, 0.001)
  for (const k of [0.58, 1.65]) s.fn('', (t) => curve(t, k), pale, true, 0.001)
  s.line(
    opts.line || '预算线',
    [
      [0, Y],
      [X, 0],
    ],
    orange,
  )
  if (!opts.noFill)
    s.fill([
      [0, 0],
      [0, Y],
      [X, 0],
    ])
  s.dot(x, y, 'E ' + pair(x, y), green, true, opts.point || '最优消费束')
  if ((m !== 100 || p !== 10 || q !== 10 || alpha !== 0.5) && !opts.noFill) {
    if (m !== 100 || p !== 10 || q !== 10)
      s.line(
        '初始预算',
        [
          [0, 10],
          [10, 0],
        ],
        gray,
        true,
      )
    if (Math.hypot(x - 5, y - 5) > 0.02) s.dot(5, 5, '初始', gray, false)
  }
  return { x, y, u }
}
export function ces(s, r, u, factor = false) {
  const f = (x) =>
    r === 0 ? (u * u) / x : 2 * u ** r - x ** r > 0 ? (2 * u ** r - x ** r) ** (1 / r) : NaN
  s.axes(factor ? 'L' : 'x₁', factor ? 'K' : 'x₂', 12, 12)
  s.fn(factor ? '等产量线' : '等效用线', f, green, false, 0.001)
  s.fn('单位替代弹性', (x) => (u * u) / x, orange, true, 0.001)
  s.dot(u, u, pair(u, u))
}
export function tangent(s, f, x, m, label) {
  s.fn('切线', (t) => f(x) + (t - x) * m, orange, true)
  s.dot(x, f(x), label || pair(x, f(x)))
}
