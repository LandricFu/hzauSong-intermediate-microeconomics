import React, { useState, useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Search,
  Bookmark,
  Menu,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  SlidersHorizontal,
  RotateCcw,
  Maximize2,
  Minimize2,
  Lightbulb,
  CheckCircle2,
  GraduationCap,
} from './icons.js'
import { compute, clip } from './models.js'
import { book, byID, lookup, chapterNames, chapters } from './knowledge.js'
import { checks } from './checks.js'
import { MathText } from './MathText.jsx'
import { Chart } from './Chart.jsx'
import { equations } from './equations.js'
import { Guide } from './Guide.jsx'
import './style.css'
import { Study } from './study/Study.jsx'

const stored = (key, d) => {
  try {
    return JSON.parse(localStorage.getItem('micro:open:v1:' + key)) ?? d
  } catch {
    return d
  }
}
const store = (key, x) => {
  try {
    localStorage.setItem('micro:open:v1:' + key, JSON.stringify(x))
  } catch {}
}
const chapterNo = (k) =>
  String(chapters.indexOf(k) + 1).padStart(2, '0')
const defaults = (c) => c.params.map((p) => p.value)
function restore() {
  const source = studyHash() ? stored('lastPlot', '') : location.hash.slice(1)
  const [id, raw] = source.split('/'),
    c = Object.hasOwn(byID, id) ? byID[id] : (Object.hasOwn(byID, stored('last', '')) ? byID[stored('last', '')] : byID.D03)
  const a = raw?.split(',').map(Number)
  return { c, values: c.params.map((p, i) => (a && valid(p, a[i]) ? a[i] : p.value)) }
}
function valid(p, x) {
  const i = (x - p.min) / p.step
  return x >= p.min && x <= p.max && Math.abs(i - Math.round(i)) < 0.00001
}
function Parameter({ p, value, change }) {
  const [draft, set] = useState(null)
  function commit() {
    if (draft !== null && draft !== '' && Number.isFinite(+draft))
      change(clip(+(p.min + Math.round((+draft - p.min) / p.step) * p.step).toFixed(6), p.min, p.max))
    set(null)
  }
  return (
    <div className="control">
      <label>
        {p.label.split(' ').map((t, i) => (
          <React.Fragment key={i}>
            {i ? ' ' : ''}
            {/^[a-zA-Zα-ω₀-₉]+$/.test(t) ? <i>{t}</i> : t}
          </React.Fragment>
        ))}
      </label>
      {p.labels ? (
        <select aria-label={p.label} value={value} onChange={(e) => change(+e.target.value)}>
          {p.labels.map((t, i) => (
            <option value={i} key={t}>
              {t}
            </option>
          ))}
        </select>
      ) : (
        <div className="range">
          <input
            aria-label={p.label}
            type="range"
            min={p.min}
            max={p.max}
            step={p.step}
            value={value}
            style={{ '--fill': ((value - p.min) / (p.max - p.min)) * 100 + '%' }}
            onChange={(e) => {
              set(null)
              change(+e.target.value)
            }}
          />
          <input
            type="number"
            aria-label={p.label + ' 数值'}
            min={p.min}
            max={p.max}
            step={p.step}
            value={draft ?? value}
            onChange={(e) => {
              set(e.target.value)
              if (e.target.value !== '' && valid(p, +e.target.value)) change(+e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.target.blur()
            }}
            onBlur={commit}
          />
        </div>
      )}
    </div>
  )
}
const tabs = ['直观理解', '名词解释', '公式推导', '随堂自测']
function Read({ c, g, tab, switchTab, go, marked, mark }) {
  const example = useRef(null)
  const [answer, choose] = useState(null)
  const [question, right, wrong, explanation] = checks[c.id]
  return (
    <div className="reading">
      {tab === 0 && (
        <>
          <p>{g.read}</p>
          <ul>
            <li>
              <strong>读图要点</strong>　{c.core[0]}
            </li>
            <li>
              <strong>本例结果</strong>　{g.results.map(([k, v]) => k + '为 ' + v).join('，')}。
            </li>
            {c.pitfalls[0] && (
              <li>
                <strong>容易混淆</strong>　{c.pitfalls[0]}
              </li>
            )}
          </ul>
          {c.core.slice(1).map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          {c.prerequisites.length > 0 && (
            <div className="row related">
              相关基础{' '}
              {c.prerequisites.map(
                (id) =>
                  byID[id] && (
                    <button key={id} onClick={() => go(id)}>
                      {byID[id].name}
                      <ChevronRight />
                    </button>
                  ),
              )}
            </div>
          )}
        </>
      )}
      {(tab === 1 || tab === 2) && (
        <Guide
          lesson={c}
          glossary={tab === 1}
          switchTab={switchTab}
          onExample={() => {
            example.current?.scrollIntoView({ block: 'start' })
            example.current?.focus({ preventScroll: true })
          }}
        />
      )}
      {tab === 2 && (
        <>
          <h3 className="workedExample" ref={example} tabIndex={-1}>
            从当前设置算起
          </h3>
          {equations[c.id] ? (
            <MathText value={'$$' + equations[c.id] + '$$'} />
          ) : (
            <div className="formula">{g.formula}</div>
          )}
          {c.id === 'D03' && (
            <>
              <p>
                把一元钱挪到另一种商品上，直到最后一元带来的效用相同。把两种商品的边际效用相除，效用的共同因子消掉。
              </p>
              <MathText
                value={String.raw`$$\frac{MU_1}{MU_2}=\frac{\alpha x_2}{(1-\alpha)x_1}=\frac{p_1}{p_2},\qquad p_1x_1+p_2x_2=m$$`}
              />
            </>
          )}
          <p>{g.steps}</p>
          {c.procedure.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          {c.formulas.length > 0 && (
            <details className="more">
              <summary>查看本节其他公式与条件</summary>
              {c.formulas.map((t, i) => (
                <div className="formula" key={i}>
                  {t}
                </div>
              ))}
            </details>
          )}
          {c.pitfalls.map((t, i) => (
            <p key={i} className="note">
              {t}
            </p>
          ))}
        </>
      )}
      {tab === 3 && (
        <div className="quiz">
          <h3>{question}</h3>
          {(c.index % 4 < 2 ? [right, wrong] : [wrong, right]).map((v, i) => (
            <button
              key={i}
              onClick={() => choose(v)}
              className={answer === v ? (v === right ? 'correct' : 'incorrect') : ''}
            >
              <b>{'AB'[i]}</b>
              {v}
            </button>
          ))}
          {answer && (
            <p role="status">
              <strong>{answer === right ? '答对了。' : '再想一想。'}</strong>
              {explanation}
            </p>
          )}
        </div>
      )}
      <footer className="row">
        <span>
          {c.id}　{c.title}
        </span>
        <span className="space" />
        <button className={marked ? 'correct' : ''} onClick={mark}>
          <CheckCircle2 />
          {marked ? '已掌握 · 撤销' : '标记已掌握'}
        </button>
      </footer>
    </div>
  )
}
function Sidebar({ c, go, close, done, saved }) {
  const [chapter, expand] = useState(c.chapter),
    [filter, mode] = useState(false),
    [q, type] = useState(''),
    input = useRef(),
    active = useRef()
  useEffect(() => {
    expand(c.chapter)
    mode(false)
    type('')
  }, [c])
  useEffect(() => {
    if (active.current) active.current.scrollIntoView({ block: 'nearest' })
  }, [chapter, c, filter])
  useEffect(() => {
    const f = () => input.current?.focus()
    window.addEventListener('focusSearch', f)
    return () => window.removeEventListener('focusSearch', f)
  }, [])
  const items = lookup(q).filter((a) => !filter || saved.includes(a.id))
  const entry = (b) => (
    <button
      key={b.id}
      ref={b === c ? active : null}
      className={'entry ' + (b === c ? 'active' : '') + (done.includes(b.id) ? ' done' : '')}
      onClick={() => {
        go(b.id)
        type('')
        mode(false)
        expand(b.chapter)
      }}
      title={b.title}
    >
      <span className="bullet">{done.includes(b.id) && <Check size={11} />}</span>
      <span>{b.name}</span>
      {saved.includes(b.id) && <Bookmark className="tiny" size={13} />}
    </button>
  )
  return (
    <aside className="sidebar">
      <Brand close={close} />
      <div className="search">
        <Search size={18} />
        <input
          ref={input}
          placeholder="搜索知识点"
          value={q}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && items[0]) go(items[0].id)
            if (e.key === 'Escape') {
              type('')
              input.current.blur()
            }
          }}
        />
        {q ? (
          <button className="icon" aria-label="清除搜索" onClick={() => type('')}>
            <X />
          </button>
        ) : (
          <kbd>⌘ K</kbd>
        )}
      </div>
      <div className="row treeTitle">
        <strong>{q ? '搜索结果' : filter ? '我的收藏' : '课程目录'}</strong>
        <span className="space" />
        <button className={'link ' + (filter ? 'filter' : '')} onClick={() => mode(!filter)}>
          <Bookmark size={15} fill={filter ? 'currentColor' : 'none'} />
          {filter ? '全部' : '收藏'}
        </button>
      </div>
      <nav>
        {filter || q ? (
          <div className="filtered">
            {items.length ? (
              items.map(entry)
            ) : (
              <p>
                {filter
                  ? '没有匹配的收藏，点击顶部书签即可收藏。'
                  : '没有找到相关内容，试试「预算」或 MRS。'}
              </p>
            )}
          </div>
        ) : (
          chapters.map((k) => (
            <React.Fragment key={k}>
              <button
                aria-expanded={chapter === k}
                className={'chapter ' + (c.chapter === k ? 'here' : '')}
                onClick={() => expand(k === chapter ? '' : k)}
              >
                <span>{chapterNo(k)}</span>
                {chapterNames[k]}
                <span className="space" />
                {chapter === k ? <ChevronDown /> : <ChevronRight />}
              </button>
              {chapter === k && (
                <div className="branch">{book.filter((b) => b.chapter === k).map(entry)}</div>
              )}
            </React.Fragment>
          ))
        )}
      </nav>
      <div className="progress">
        已掌握　{done.length} / {book.length}
        <div>
          <i style={{ width: (done.length / book.length) * 100 + '%' }} />
        </div>
      </div>
    </aside>
  )
}
function Brand({ close }) {
  return (
    <div className="brand">
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          <path d="M7 4 Q-6 63 55 54" />
          <path d="M20 6 Q11 51 54 43" />
          <path d="M32 9 Q28 37 52 32" />
        </g>
      </svg>
      <div>
        <strong>微观实验室</strong>
        <span>中级微观经济学</span>
      </div>
      <button className="mobileClose icon" aria-label="关闭目录" onClick={close}>
        <X />
      </button>
    </div>
  )
}
function Workspace({ c, g, values, setLesson, large, zoom, reset }) {
  return (
    <section className={'workspace ' + (large ? 'expanded' : '')}>
      <div className="diagram">
        <div className="legend row">
          {g.items.length ? (
            g.items.map((l) => (
              <span key={l.name}>
                <i className={l.kind + (l.dash ? ' dashed' : '')} style={{ color: l.color }} />
                {l.name}
              </span>
            ))
          ) : (
            <strong>数值比较</strong>
          )}
          <span className="space" />
          <button
            title={large ? '还原图表' : '放大图表'}
            aria-label={large ? '还原图表' : '放大图表'}
            className="icon frame"
            onClick={() => zoom(!large)}
          >
            {large ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        <Chart g={g} />
      </div>
      <div className="inspector">
        <div className="row panelTitle">
          <SlidersHorizontal />
          <strong>参数调节</strong>
          <span className="space" />
          <button className="link" onClick={reset || (() => setLesson({ c, values: defaults(c) }))}>
            <RotateCcw />
            重置
          </button>
        </div>
        <div className="controls">
          {c.params.map((p, i) => (
            <Parameter
              key={c.id + i}
              p={p}
              value={values[i]}
              change={(v) => setLesson({ c, values: values.map((a, j) => (i === j ? v : a)) })}
            />
          ))}
        </div>
        <div className="results" aria-live="polite">
          {g.results.map(([k, v]) => (
            <div className="row" key={k}>
              <span>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
const studyHash = () => (/^#study(?:\/|$)/.test(location.hash) ? location.hash : '')
function App() {
  const [route, setRoute] = useState(studyHash)
  const [{ c, values }, setLesson] = useState(restore)
  const [tab, showTab] = useState(0),
    [side, setSide] = useState(innerWidth > 980),
    [large, zoom] = useState(false),
    [done, finish] = useState(() => stored('done', [])),
    [saved, save] = useState(() => stored('saved', []))
  const g = useMemo(() => compute(c.id, values), [c, values])
  const toggle = (a, b, k) => {
    const next = a.includes(c.id) ? a.filter((v) => v !== c.id) : [...a, c.id]
    b(next)
    store(k, next)
  }
  function switchTab(i) {
    showTab(i)
    const tabs = document.querySelector('.tabs')
    if (tabs.getBoundingClientRect().top <= 1) {
      window.scrollBy(0, tabs.nextElementSibling.getBoundingClientRect().top - tabs.offsetHeight)
    }
  }
  function go(id) {
    const x = byID[id]
    if (!x) return
    if (c.id !== id) {
      history.pushState(null, '', '#' + id)
      setLesson({ c: x, values: defaults(x) })
      showTab(0)
      zoom(false)
    }
    if (innerWidth <= 980) setSide(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (route || studyHash()) return
    document.title = c.name + ' · 微观实验室'
    store('last', c.id)
    store('lastPlot', c.id + '/' + values.join(','))
    history.replaceState(null, '', '#' + c.id + '/' + values.join(','))
  }, [c, values, route])
  useEffect(() => {
    const onBack = () => {
      setRoute(studyHash())
      if (innerWidth <= 980) setSide(false)
      if (!studyHash()) setLesson(restore())
      showTab(0)
      zoom(false)
      window.scrollTo(0, 0)
    }
    const key = (e) => {
      if (studyHash()) {
        if (e.key === 'Escape' && innerWidth <= 980) setSide(false)
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSide(true)
        setTimeout(() => dispatchEvent(new Event('focusSearch')), 60)
      }
      if (e.key === 'Escape') {
        zoom(false)
        if (innerWidth <= 980) setSide(false)
      }
    }
    const mq = matchMedia('(max-width:980px)'),
      adapt = () => setSide(!mq.matches)
    mq.addEventListener('change', adapt)
    addEventListener('popstate', onBack)
    addEventListener('hashchange', onBack)
    addEventListener('keydown', key)
    return () => {
      mq.removeEventListener('change', adapt)
      removeEventListener('popstate', onBack)
      removeEventListener('hashchange', onBack)
      removeEventListener('keydown', key)
    }
  }, [])
  const marked = saved.includes(c.id)
  return (
    <div className={'app ' + (side ? 'withSide' : '')}>
      {route ? (
        <Study
          route={route}
          side={side}
          setSide={setSide}
          Brand={Brand}
          Workspace={Workspace}
          original={'#' + c.id + '/' + values.join(',')}
        />
      ) : (
        <>
          {side && (
            <>
              <div className="mobileBackdrop" onClick={() => setSide(false)} />
              <Sidebar c={c} go={go} close={() => setSide(false)} done={done} saved={saved} />
            </>
          )}
          <main>
            <header className="toolbar row">
              <button className="icon" aria-label="课程目录" onClick={() => setSide(!side)}>
                <Menu />
              </button>
              <div className="crumb">
                <span>{chapterNames[c.chapter]}</span>
                <em>/</em>
                <b>{c.id} · {c.name}</b>
              </div>
              <span className="space" />
              <a className="courseLink" href="#study/">
                <GraduationCap size={18} />
                分步学习
              </a>
              <button
                className="icon bookmark"
                title={marked ? '取消收藏' : '收藏当前知识点'}
                aria-label="收藏当前知识点"
                aria-pressed={marked}
                onClick={() => toggle(saved, save, 'saved')}
              >
                <Bookmark fill={marked ? 'currentColor' : 'none'} />
              </button>
              <i className="divider" />
              <button aria-label="上一个" disabled={c.index === 0} onClick={() => go(book[c.index - 1].id)}>
                <ArrowLeft />
                <span>上一个</span>
              </button>
              <button
                className="primary"
                aria-label="下一个"
                disabled={c.index === book.length - 1}
                onClick={() => go(book[c.index + 1].id)}
              >
                <span>下一个</span>
                <ArrowRight />
              </button>
            </header>
            <article>
              <div className="intro">
                <h1>{c.name}</h1>
                <span>{c.en}</span>
              </div>
              <p className="question">{c.ask}</p>
              <Workspace {...{ c, g, values, setLesson, large, zoom }} />
              <div className="hint row">
                <Lightbulb />
                <strong>试一试</strong>
                <span>{c.tip}</span>
              </div>
              <div className="tabs row">
                {tabs.map((t, i) => (
                  <button
                    className={tab === i ? 'on' : ''}
                    aria-pressed={tab === i}
                    key={t}
                    onClick={() => switchTab(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Read
                c={c}
                g={g}
                tab={tab}
                switchTab={switchTab}
                key={c.id}
                go={go}
                marked={done.includes(c.id)}
                mark={() => toggle(done, finish, 'done')}
              />
            </article>
          </main>
        </>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
