import React, { useState, useRef, useLayoutEffect } from 'react'
import { scaleLinear } from 'd3-scale'
import { green, gray, n, clip } from './engine.js'

function dims(str) {
  return [...str].reduce((a, v) => a + (/[^\x00-\xff]/.test(v) ? 14 : 8), 0)
}
const textProps = { fontFamily: 'Arial, PingFang SC, sans-serif', fontSize: 13, fill: '#4a5652' }
function Bars({ g, W, H }) {
  const values = g.bars.map((b) => b.value),
    lo = Math.min(0, ...values),
    hi = Math.max(0, ...values)
  const scale = scaleLinear([lo, hi === lo ? 1 : hi], [50, W - 60]),
    h = (H - 30) / g.bars.length
  return (
    <g {...textProps}>
      <path d={'M' + scale(0) + ' 15V' + (H - 15)} stroke="#a9b8b2" />
      {g.bars.map(({ name, value, c }, i) => {
        const y = 15 + i * h + h * 0.54,
          z = scale(0),
          x = scale(value),
          b = Math.min(h * 0.34, 38)
        return (
          <g key={name}>
            <text x={24} y={y - b / 2 - 10} fill="#243c32" fontWeight="500">
              {name}
            </text>
            <rect
              x={Math.min(x, z)}
              y={y - b / 2}
              width={Math.max(1, Math.abs(x - z))}
              height={b}
              fill={c}
              rx="3"
            />
            <text
              x={x + (value < 0 ? -7 : 7)}
              y={y + 5}
              textAnchor={value < 0 ? 'end' : 'start'}
              fontWeight="600"
              fill={c}
            >
              {n(value)}
            </text>
          </g>
        )
      })}
    </g>
  )
}
function Axes({ g, W, H, mouse }) {
  const small = W < 520,
    network = !g.x && !g.y
  const left = small ? 42 : 62,
    top = 35,
    right = W - (small ? 25 : 55),
    bottom = H - 43
  const x = scaleLinear([g.x0, g.X], [left, right]),
    y = scaleLinear([g.y0, g.Y], [bottom, top])
  const tick = (scale, amount) => scale.ticks(amount).map((v) => +v.toPrecision(7))
  const xt = tick(x, Math.floor((right - left) / (small ? 52 : 45))),
    yt = tick(y, Math.floor((bottom - top) / 32))
  const path = (points) => {
    let move = true,
      out = ''
    for (const [a, b] of points) {
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        move = true
        continue
      }
      out +=
        (move ? 'M' : 'L') + clip(x(a), -1e5, 1e5).toFixed(2) + ' ' + clip(y(b), -1e5, 1e5).toFixed(2)
      move = false
    }
    return out
  }
  const boxes = [],
    labels = []
  for (const d of g.dots) {
    if (!d.label) continue
    const u = x(d.x),
      v = y(d.y),
      w = dims(d.label) + 15,
      h = 26
    const same = labels.find((a) => Math.abs(a.u - u) < 1 && Math.abs(a.v - v) < 1)
    if (same && same.d.label.length + d.label.length < 12) {
      same.d = { ...same.d, label: same.d.label + ' / ' + d.label }
      same.w = dims(same.d.label) + 14
      same.l = clip(same.l, 1, W - same.w - 2)
      continue
    }
    const tries = [
      [32, -48],
      [-w - 28, -48],
      [25, 17],
      [-w - 25, 17],
      [10, -74],
      [-w - 10, -74],
      [10, 44],
      [-w - 8, 44],
    ]
    let best
    for (const [dx, dy] of tries) {
      const l = clip(u + dx, left - 6, right - w + 12),
        t = clip(v + dy, top - 21, bottom - h + 4)
      let score = Math.abs(l - u - dx) + Math.abs(t - v - dy)
      if (boxes.some((a) => l < a.l + a.w + 5 && l + w > a.l - 5 && t < a.t + h + 4 && t + h > a.t - 4))
        score += 500
      for (const a of g.dots)
        if (a.label && x(a.x) > l - 8 && x(a.x) < l + w + 8 && y(a.y) > t - 8 && y(a.y) < t + h + 8)
          score += 200
      if (!best || score < best.score) best = { d, u, v, l, t, w, h, score }
      if (!score) break
    }
    boxes.push(best)
    labels.push(best)
  }
  let hover
  if (
    mouse &&
    !network &&
    mouse[0] >= left &&
    mouse[0] <= right &&
    mouse[1] >= top &&
    mouse[1] <= bottom
  ) {
    const [u, v] = mouse
    let best = 25
    for (const l of g.lines)
      if (!l.dash || l.points.length > 3) {
        for (let i = 1; i < l.points.length; i++) {
          const [a, b] = l.points[i - 1],
            [c, d] = l.points[i]
          if (!Number.isFinite(b + d) || c === a || (u - x(a)) * (u - x(c)) > 0) continue
          const z = y(b) + ((u - x(a)) * (y(d) - y(b))) / (x(c) - x(a)),
            dist = Math.abs(z - v)
          if (dist < best && z >= top && z <= bottom) {
            best = dist
            hover = { u, v: z, c: l.c }
          }
        }
      }
  }
  return (
    <g {...textProps}>
      <defs>
        <clipPath id="plot">
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      {!network && (
        <g>
          <rect
            x={left}
            y={top}
            width={right - left}
            height={bottom - top}
            fill="#fff"
            stroke="#dfe5e2"
          />
          {xt.map((t) => (
            <g key={t}>
              <path d={'M' + x(t) + ' ' + top + 'V' + bottom} stroke="#dce2e0" />
              <text x={x(t)} y={bottom + 22} textAnchor="middle" fontSize={small ? 11 : 13}>
                {n(t)}
              </text>
            </g>
          ))}
          {yt.map((t) => (
            <g key={t}>
              <path d={'M' + left + ' ' + y(t) + 'H' + right} stroke="#dce2e0" />
              <text x={left - 9} y={y(t) + 4} textAnchor="end" fontSize={small ? 11 : 13}>
                {n(t)}
              </text>
            </g>
          ))}
          <path
            d={'M' + left + ' ' + (top - 12) + 'V' + bottom + 'H' + (right + 14)}
            fill="none"
            stroke="#26322c"
            strokeWidth="1.45"
          />
          <path
            d={
              'M' +
              (left - 4) +
              ' ' +
              (top - 7) +
              'l4 -8 4 8 -4 -2z M' +
              (right + 8) +
              ' ' +
              (bottom - 4) +
              'l8 4 -8 4 2 -4z'
            }
            fill="#26322c"
          />
          {g.y0 < 0 && <path d={'M' + left + ' ' + y(0) + 'H' + right} stroke="#74867e" />}
          {g.x0 < 0 && <path d={'M' + x(0) + ' ' + top + 'V' + bottom} stroke="#74867e" />}
          <g fill="#152820" fontSize="14" fontWeight="500">
            <text x={left + 10} y={top - 14} fontSize={g.y === 'x₂' ? 19 : 14}>
              {g.y}
            </text>
            {g.x === 'x₁' && !small ? (
              <text x={right + 21} y={bottom + 6} fontSize="19">
                {g.x}
              </text>
            ) : (
              <text x={(left + right) / 2} y={bottom + 40} textAnchor="middle">
                {g.x}
              </text>
            )}
          </g>
        </g>
      )}
      <g clipPath="url(#plot)">
        {g.areas.map((l, i) => (
          <path
            key={i}
            d={path(l.points) + 'Z'}
            fill={l.c}
            fillOpacity={g.areas.length > 1 ? 0.18 : 0.115}
          />
        ))}
        {g.lines.map((l, i) => (
          <path
            key={i}
            d={path(l.points)}
            fill="none"
            stroke={l.c}
            strokeWidth={l.dash ? 1.6 : 2.65}
            strokeLinejoin="round"
            strokeDasharray={l.dash ? '6 5' : undefined}
          />
        ))}
        {g.dots.map(
          (d, i) =>
            d.guides && (
              <path
                key={i}
                d={'M' + left + ' ' + y(d.y) + 'H' + x(d.x) + 'V' + bottom}
                fill="none"
                stroke={d.c}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            ),
        )}
      </g>
      {g.dots.map((d, i) => (
        <g key={i} fill={d.c}>
          {d.label && <circle cx={x(d.x)} cy={y(d.y)} r="12" opacity=".19" />}
          <circle
            cx={x(d.x)}
            cy={y(d.y)}
            r={d.label ? 6 : 1.4}
            stroke={d.label ? 'white' : 'none'}
            strokeWidth="1.5"
          />
        </g>
      ))}
      {labels.map(({ d, u, v, l, t, w, h }, i) => (
        <g key={i}>
          <line x1={u} y1={v} x2={l + w / 2} y2={t + h / 2} stroke={d.c} strokeWidth="1.2" />
          <rect x={l} y={t} width={w} height={h} rx="5" fill="white" fillOpacity=".96" stroke={d.c} />
          <text x={l + w / 2} y={t + 18} textAnchor="middle" fill={d.c} fontSize="14" fontWeight="600">
            {d.label}
          </text>
        </g>
      ))}
      {hover && (
        <g pointerEvents="none">
          <circle cx={hover.u} cy={hover.v} r="5" fill={hover.c} stroke="white" />
          <g
            transform={
              'translate(' +
              clip(hover.u - 66, 2, W - 134) +
              ',' +
              (hover.v < 60 ? hover.v + 15 : hover.v - 43) +
              ')'
            }
          >
            <rect width="132" height="28" rx="6" fill="#18372f" />
            <text x="66" y="19" textAnchor="middle" fill="white">
              {n(x.invert(hover.u))} , {n(y.invert(hover.v))}
            </text>
          </g>
        </g>
      )}
    </g>
  )
}
export function Chart({ g }) {
  const box = useRef(null),
    [[W, H], size] = useState([600, 386]),
    [mouse, move] = useState(null)
  useLayoutEffect(() => {
    const o = new ResizeObserver(([entry]) =>
      size([Math.max(250, entry.contentRect.width), Math.max(240, entry.contentRect.height)]),
    )
    o.observe(box.current)
    return () => o.disconnect()
  }, [])
  return (
    <div className="plot" ref={box}>
      <svg
        role="img"
        aria-label={g.results.map((a) => a.join(' ')).join('，')}
        viewBox={'0 0 ' + W + ' ' + H}
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect()
          move([e.clientX - b.left, e.clientY - b.top])
        }}
        onPointerLeave={() => move(null)}
      >
        <rect width={W} height={H} fill="#fff" />
        {g.bars.length ? <Bars g={g} W={W} H={H} /> : <Axes g={g} W={W} H={H} mouse={mouse} />}
      </svg>
    </div>
  )
}
