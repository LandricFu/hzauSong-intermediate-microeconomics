import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import {
  Menu,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  BookOpen,
  FlaskConical,
  GraduationCap,
  ClipboardList,
  RotateCcw,
  ExternalLink,
  Clock3,
} from '../icons.js'
import { compute } from '../models.js'
import { byID } from '../knowledge.js'
import { guides } from '../notes/index.js'
import { MathText } from '../MathText.jsx'
import {
  days,
  all,
  find,
  stages,
  href,
  pass,
  completed,
  level,
  issues,
  independentPass,
  attempt,
} from './path.js'
import { Exam, Practice, Example } from './Work.jsx'
import './study.css'

const storage = 'micro:open:study:v1'
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(storage))
    if (d && typeof d === 'object' && !Array.isArray(d)) return d
  } catch {}
  return {}
}
function Rail({ d, active, route, Brand, close, miss }) {
  const [day, select] = useState(active?.day ?? find(d.last?.key)?.day ?? 0)
  const ref = useRef()
  useEffect(() => {
    if (active) select(active.day)
  }, [active])
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest' })
  }, [day, active])
  const done = all.filter((t) => completed(t, d)).length
  return (
    <>
      <div className="mobileBackdrop" onClick={close} />
      <aside
        className="sidebar studyRail"
        onClick={(e) => {
          if (e.target.closest('a') && innerWidth <= 980) close()
        }}
      >
        <Brand close={close} />
        <a className={'railLink ' + (!active && !route.includes('review') ? 'current' : '')} href={href()}>
          <GraduationCap />
          分步学习总览
        </a>
        <a className={'railLink ' + (route.includes('review') ? 'current' : '')} href={href('review')}>
          <ClipboardList />
          我的复测与错题
          <span className="space" />
          <small>{miss}</small>
        </a>
        <nav aria-label="学习目录">
          {days.map(({ title, rows }, i) => (
            <React.Fragment key={i}>
              <button
                className={'chapter ' + (day === i ? 'here' : '')}
                onClick={() => select(day === i ? -1 : i)}
                aria-expanded={day === i}
              >
                <span>0{i + 1}</span>
                {title}
                <span className="space" />
                {day === i ? <ChevronDown /> : <ChevronRight />}
              </button>
              {day === i && (
                <div className="branch">
                  {rows.map((t) => {
                    const done = completed(t, d)
                    return (
                      <a
                        key={t.key}
                        href={href(t.key, d.last?.key === t.key ? d.last.step : 0)}
                        ref={t === active ? ref : null}
                        className={'entry ' + (t === active ? 'active ' : '') + (done ? 'done' : '')}
                      >
                        <span className="bullet">{done && <Check size={11} />}</span>
                        {t.title}
                      </a>
                    )
                  })}
                </div>
              )}
            </React.Fragment>
          ))}
        </nav>
        <div className="progress">
          已完成　{done} / {all.length} 项活动
          <div>
            <i style={{ width: (100 * done) / all.length + '%' }} />
          </div>
        </div>
      </aside>
    </>
  )
}
const paths = [
  ['钱有限，怎么买？', '偏好与预算', '效用最大化', '普通需求'],
  ['价格变了，补多少？', '固定旧效用', '支出最小化', '补偿需求'],
  ['交足订单，怎么省？', '技术与产量', '成本最小化', '要素需求'],
  ['卖多少最划算？', '产品需求与成本', '利润最大化', '产量与定价'],
]
function Overview({ d }) {
  const unfinished = all.find((t) => !completed(t, d))
  const last = find(d.last?.key)
  const resume = last && !completed(last, d) ? last : unfinished
  const [day, select] = useState(resume?.day ?? 0)
  const group = days[day]
  return (
    <>
      <div className="intro">
        <h1>中级微观经济学</h1>
      </div>
      <p className="question">从一份 16 元的午餐，到一家企业如何定价。</p>
      <div className="overviewHead">
        <div>
          <h2>{resume ? (last ? '继续学习 · ' : '从这里开始 · ') + resume.title : '分步学习已完成'}</h2>
          <p>
            {resume
              ? '三个单元可按自己的节奏学习。准备一张草稿纸和计算器，先写下自己的第一行。'
              : '回看首次表现，优先补练仍需提示或订正的题目。'}
          </p>
        </div>
        <a
          className="act solid"
          href={resume ? href(resume.key, resume === last ? d.last.step : 0) : href('review')}
        >
          {resume ? (last ? '继续学习' : '开始诊断') : '回看结果'} <ArrowRight />
        </a>
      </div>
      <details className="how">
        <summary>每节课怎么学，做到哪一步算完成？</summary>
        <p>
          先用自己的话读懂目标，再做一次预测。调整图形，观察结果和预测是否相符。例题每次只揭晓一步，先在草稿纸试算下一步。带练卡住时可点提示。独立题和复测分别提交，订正时遮住原解。每节最后再试着讲给别人听。
        </p>
        <p>
          独立练习和任一组复测都答对，该课就会打勾。整组训练交卷后打勾，成绩另记。错题页可查看第一次卡在哪，按提示重做。课表允许自由跳转，建议按顺序完成。
        </p>
      </details>
      <div className="mapTitle">
        <h2>四个问题串起整门课</h2>
        <small>点任一行进入对应讲解</small>
      </div>
      <div className="routeMap">
        {paths.map(([label, ...p], i) => (
          <a key={i} href={href(['D03', 'D08', 'C01', 'B05'][i])}>
            <strong>{label}</strong>
            <div>
              {p.map((s, j) => (
                <React.Fragment key={j}>
                  {j > 0 && <ArrowRight size={16} />}
                  <span>{s}</span>
                </React.Fragment>
              ))}
            </div>
            <ChevronRight size={17} />
          </a>
        ))}
      </div>
      <div className="tabs row dayTabs">
        {days.map((x, i) => (
          <button key={i} className={i === day ? 'on' : ''} onClick={() => select(i)}>
            第{'一二三'[i]}单元 <span>{x.title}</span>
          </button>
        ))}
      </div>
      <div className="dayGoal">
        <strong>{group.title}</strong>
        <span>{group.goal}</span>
      </div>
      <div className="outline">
        {group.rows.map((t) => (
          <a key={t.key} href={href(t.key)}>
            <span>{String(t.num).padStart(2, '0')}</span>
            {t.items ? <ClipboardList /> : <BookOpen />}
            <b>{t.title}</b>
            <small>{completed(t, d) ? '已完成' : t.items ? '整组作答' : level(t, d)}</small>
            <span>{t.minutes} 分钟</span>
            <ChevronRight />
          </a>
        ))}
      </div>
      <p className="sourceNote">
        用时仅供参考。进度仅保存在当前浏览器和打开方式下。
      </p>
    </>
  )
}
function Lab({ t, Workspace, save, a }) {
  const { index, to, prediction, yes, why, initial } = t.experiment,
    c = byID[t.id]
  const base = initial || c.params.map((p) => p.value)
  const [values, change] = useState(a.values || base),
    [large, zoom] = useState(false)
  const g = compute(t.id, ['S02', 'S03'].includes(t.id) ? [...values, 1] : values)
  function update(values) {
    change(values)
    save({ values })
  }
  const at = values.every((x, i) => x === (i === index ? to : base[i]))
  function predict(v) {
    const next = base.map((x, i) => (i === index ? to : x))
    change(next)
    save({ prediction: v, values: next })
  }
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') zoom(false)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  return (
    <div className="courseLab">
      <div className="labQuestion">
        <div>
          <b>先预测</b>　{prediction}
          {a.prediction != null && (
            <p role="status">
              <strong>{yes === a.prediction ? '预测正确。' : '再看变化方向。'}</strong>
              {why} {!at && '当前已离开验证参数。'}
            </p>
          )}
        </div>
        <div className="row wrap">
          {a.prediction == null ? (
            <>
              <button onClick={() => predict(true)}>会</button>
              <button onClick={() => predict(false)}>不会</button>
            </>
          ) : (
            <>
              <button onClick={() => update(base)}>初始值</button>
              <button disabled={at} onClick={() => predict(a.prediction)}>
                验证值
              </button>
            </>
          )}
        </div>
      </div>
      <Workspace
        {...{ c, g, values, large, zoom }}
        reset={() => update(base)}
        setLesson={(x) => update(x.values)}
      />
      <div className="liveText">
        <b>按当前参数计算</b>
        <p>{g.read}</p>
        <p>{g.steps}</p>
      </div>
    </div>
  )
}
function Theory({ t }) {
  const [id, pick] = useState(t.id),
    c = byID[id],
    guide = guides[id]
  return (
    <div className="paper theory">
      <p className="story">{t.lead}</p>
      <div className="notice">
        <strong>落笔第一步</strong>
        <p>{t.hint}</p>
      </div>
      <div className="row wrap refsStudy">
        {[t.id, ...t.also].map((k) => (
          <button
            key={k}
            aria-pressed={id === k}
            onClick={() => {
              pick(k)
            }}
          >
            {byID[k].name}
          </button>
        ))}
      </div>
      <p>
        <MathText value={guide.aim} />
      </p>
      {id === 'M02' && (
        <details open>
          <summary>从初微到求导，先试算一份利润</summary>
          <p>
            把数量从 2 提到 3，利润 12q−q² 从 20 增至 27，整份多赚 7。现在只加很小的 h，把利润增量除以
            h，得到 12−2q−h。让 h 趋近 0，就得到导数 12−2q。在 q=2 处它是 8，表示局部变化率。
          </p>
          <p>
            常数的导数为 0。幂函数求导时，指数移到前面，幂次减一。例如 q³ 变成
            3q²。再求一次导数看斜率变化。多变量时只动一个量，例如 xy 对 x 的偏导为 y。
          </p>
        </details>
      )}
      {id === 'M04' && (
        <details open>
          <summary>第一次用乘子，三行式子怎么来</summary>
          <p>
            先把花不完的钱写成 m−pₓx−pᵧy。两样都想多买时，最优点剩余为零。把剩余乘 λ 加到效用后面。对 x
            求偏导给出 MUₓ−λpₓ=0，对 y 同理。对 λ 求偏导就是把剩余设为零。
          </p>
          <p>
            前两式相除消掉
            λ，就得到主观交换比等于市场交换比。最后联立预算。出现负消费量或效用有折角时要另外检查边界。
          </p>
        </details>
      )}
      {id === 'R01' && (
        <details open>
          <summary>再走一步，如何检查三次购买</summary>
          <p>
            把每次选择做成一个节点。若 A 能买 B、B 能买 C，沿箭头可推知 A 间接显示偏好于 C。若还能从 C 走回
            A，形成循环。用上方「传递关系与 SARP」查看完整判定。
          </p>
        </details>
      )}
      {id === 'A02' && (
        <details open>
          <summary>题目改问收入弹性或交叉弹性怎么办</summary>
          <p>
            若需求是 m/(2pₓ)，收入增加 1%，购买量增加 1%，收入弹性为 1。若需求改为 20−pₓ+2pᵧ，在两价均为 5
            时，交叉弹性为 2×5/25=0.4。正值说明 y 涨价会增加 x 的普通需求。
          </p>
        </details>
      )}
      {['S02', 'S03'].includes(id) && (
        <p className="sourceNote">
          下方自由实验推导用橘子单价 2.5，分步学习图形和例题把它简化为 1。两种设定的 x 支出都占一半。
        </p>
      )}
      <details>
        <summary>先认符号与术语 · {guide.terms.length} 项</summary>
        <dl className="terms">
          {guide.terms.map((x) => (
            <div key={x.term}>
              <dt>
                {x.term}
                <span>{x.english}</span>
              </dt>
              <dd>
                <MathText value={x.meaning} />
              </dd>
            </div>
          ))}
        </dl>
      </details>
      <ol className="working">
        {guide.steps.map((x, i) => (
          <li key={i}>
            <div className="stepAsk">
              <h4>{x.title}</h4>
            </div>
            <MathText value={x.why} />
            {x.formulas.map((s, j) => (
              <MathText key={j} value={'$$' + s + '$$'} />
            ))}
          </li>
        ))}
      </ol>
      <div className="notice">
        <strong>最后核对　</strong>
        <MathText value={guide.check} />
      </div>
      <a className="act" href={'#' + id} target="_blank" rel="noreferrer">
        <FlaskConical />
        {c.name} · 自由实验与自测 <ExternalLink />
      </a>
    </div>
  )
}
function Recall({ t, a, save }) {
  return (
    <section className="paper recall">
      <h3>最后，试着教给别人</h3>
      <p>{t.recall}</p>
      <textarea
        placeholder="用自己的话写一两句，保存在本机…"
        aria-label="我的复述"
        maxLength={3000}
        value={a.note || ''}
        onChange={(e) => save({ note: e.target.value })}
      />
      <details>
        <summary>展开参考要点，自行核对</summary>
        <p>{t.recallKey}</p>
        <div className="row wrap">
          <button aria-pressed={a.self === true} onClick={() => save({ self: true })}>
            能独立解释
          </button>
          <button aria-pressed={a.self === false} onClick={() => save({ self: false })}>
            还需复习
          </button>
        </div>
      </details>
    </section>
  )
}
function Review({ d, list }) {
  const tasks = all.filter((t) => t.tasks)
  const independent = tasks.filter((t) => d[t.key + ':2']?.first)
  const correct = independent.filter((t) => independentPass(attempt(t, 2, d)))
  const gap = tasks.filter(
    (t) =>
      d[t.key]?.self === false ||
      ([2, 3, 4].some((i) => d[t.key + ':' + i]?.first?.help) &&
        ![3, 4].some((i) => independentPass(attempt(t, i, d)))) ||
      (d[t.key + ':1']?.help && !completed(t, d)) ||
      (pass(t, 2, d) && !pass(t, 3, d) && !pass(t, 4, d)),
  )
  return (
    <>
      <div className="intro">
        <h1>我的复测与错题</h1>
      </div>
      <p className="question">
        {independent.length
          ? '首次独立答对 ' +
            correct.length +
            ' / ' +
            independent.length +
            ' 节已作答，正确率 ' +
            Math.round((100 * correct.length) / independent.length) +
            '%'
          : '还没有独立练习记录'}
        　·　还有 {tasks.length - independent.length} 节未验证
      </p>
      <div className="paper">
        <p>
          训练目标为首次独立练习正确率达到 80%，列式达到
          85%。未做的课单独列出，不代表已掌握。首次作答用过提示不计入独立答对，重做只更新最近结果。
        </p>
        <h2>整组记录</h2>
        <div className="outline">
          {all
            .filter((t) => t.items)
            .map((t) => {
              const a = d[t.key]
              return (
                <a key={t.key} href={href(t.key)}>
                  <ClipboardList />
                  <b>{t.title}</b>
                  <span>
                    {a?.first
                      ? '首次 ' + a.first.points + '/' + a.first.total + (a.first.help ? ' · 用过提示' : '')
                      : a?.start
                        ? '进行中'
                        : '未交卷'}
                  </span>
                  <ChevronRight />
                </a>
              )
            })}
        </div>
        <h2>优先补练 · {gap.length}</h2>
        <div className="row wrap">
          {gap.map((t) => (
            <a
              className="act"
              key={t.key}
              href={href(t.key, d[t.key]?.self === false ? 0 : pass(t, 2, d) ? 5 : 4)}
            >
              {t.title}
              <ArrowRight />
            </a>
          ))}
        </div>
        {!gap.length && <p>用过提示、未完成复测或复述有困难的课会在这里显示。</p>}
        <h2>首个卡点 · {list.length}</h2>
        {!list.length && <p>暂无错题记录。提交时会保留首次错误，订正后仍能回看。</p>}
        {list.map((x) => (
          <section key={x.key} className="issue">
            <small>
              第 {x.t.day + 1} 单元 · {x.t.title} / {x.label}
            </small>
            <h3>
              {x.first}　{x.fixed ? '已订正' : '待订正'}
            </h3>
            <p>{find(x.id).hint}</p>
            <div className="row wrap">
              <a className="act" href={href(x.id)}>
                回看讲解
              </a>
              <a
                className="act"
                href={
                  x.anchor == null
                    ? href(x.t.key, x.step) + (x.label === '补测' ? '/4' : '')
                    : href(x.t.key) + '/0/' + x.anchor
                }
              >
                回到原题
              </a>
              <a className="act" href={href(x.id, 5) + (x.step === 5 && x.label !== '补测' ? '/4' : '')}>
                变式复测 <ArrowRight />
              </a>
            </div>
          </section>
        ))}
        <details>
          <summary>怎样判断学习进度</summary>
          <p>
            课程完成条件为独立练习和一组复测均做对，订正通过也计完成。整组活动以交卷为准。L1 为已打开，L2
            为自评理解，L3 为带练或订正，L4 为独立题或复测首次答对，L5
            需独立题和包含条件变化的第一组复测均首次答对。记录只反映本站作答。
          </p>
        </details>
      </div>
    </>
  )
}
export function Study({ route, side, setSide, Brand, Workspace, original }) {
  const [d, update] = useState(load),
    [error, warn] = useState(false)
  const [, key, index, extra] = route.split('/'),
    t = find(key),
    step = t?.tasks && stages[index] ? Number(index) : 0
  const review = key === 'review',
    next = t && all[all.indexOf(t) + 1]
  const record = d[key] || {}
  const list = issues(d)
  const set = (k, patch) =>
    update((old) => {
      const previous = old[k] || {}
      const delta = typeof patch === 'function' ? patch(previous) : patch
      return { ...old, [k]: { ...previous, ...delta } }
    })
  const save = (patch) => set(key, patch)
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(d))
    } catch {
      warn(true)
    }
  }, [d])
  useLayoutEffect(() => {
    document.title = (t?.title || (review ? '复测与错题' : '分步学习')) + ' · 微观实验室'
    if (t) {
      set('last', { key, step })
      if (step === 0) save({ seen: true })
    }
    window.scrollTo(0, 0)
  }, [route])
  const stageId = step === 5 && extra === '4' ? 4 : step - 2
  const forward = t?.tasks && step < 5
  const target = forward ? href(key, step + 1) : next ? href(next.key) : href('review')
  const prev = t && all[all.indexOf(t) - 1]
  const close = () => setSide(false)
  return (
    <div className="study">
      {side && (
        <Rail {...{ d, active: t, route, Brand, close }} miss={list.filter((x) => !x.fixed).length} />
      )}
      <main>
        <header className="toolbar row">
          <button aria-label="学习目录" className="icon" onClick={() => setSide(!side)}>
            <Menu />
          </button>
          <a href={href()} className="trail">
            分步学习
          </a>
          {t && (
            <span className="trailDay">
              /　第 {t.day + 1} 单元　·　{String(t.num).padStart(2, '0')}
            </span>
          )}
          <span className="space" />
          <a className="act plain" href={href('review')}>
            <ClipboardList />
            复测与错题
          </a>
          <a className="act" href={original}>
            <FlaskConical />
            自由实验
          </a>
        </header>
        <article className="studyContent">
          {error && (
            <div className="notice amber">浏览器未能保存进度，当前页面仍可练习。请保持此标签页打开。</div>
          )}
          {!t ? (
            review ? (
              <Review d={d} list={list} />
            ) : (
              <Overview d={d} />
            )
          ) : (
            <>
              <div className="intro">
                <h1>{t.title}</h1>
              </div>
              <div className="lessonMeta">
                <Clock3 size={16} /> {t.minutes} 分钟 <span>·</span>{' '}
                {t.items ? (record.submitted ? '已交卷' : '整组训练') : level(t, d)}{' '}
                {t.tasks && (
                  <span>
                    ·　{t.id}　{byID[t.id].name}
                  </span>
                )}
              </div>
              {t.tasks && (
                <div className="tabs row courseTabs">
                  {stages.map((s, i) => (
                    <a
                      href={href(t.key, i)}
                      key={i}
                      className={i === step ? 'on' : ''}
                      aria-current={i === step ? 'step' : undefined}
                    >
                      {s}
                      {i >= 3 && (pass(t, i - 2, d) || (i === 5 && pass(t, 4, d))) && <Check size={13} />}
                    </a>
                  ))}
                </div>
              )}
              <div key={route} className="stage">
                {t.items &&
                  ['open2', 'open3', 'final'].includes(t.id) &&
                  !record.submitted &&
                  !record.start &&
                  list.some((x) => !x.fixed && x.t.day < t.day) && (
                    <details className="prior">
                      <summary>前面还有未订正的问题 · 建议先闭卷，再回看</summary>
                      <div className="row wrap">
                        {[...new Set(list.filter((x) => !x.fixed && x.t.day < t.day).map((x) => x.id))].map(
                          (id) => (
                            <a key={id} className="act" href={href(id, 5)}>
                              {find(id).title} · 复测
                            </a>
                          ),
                        )}
                      </div>
                    </details>
                  )}
                {t.items ? (
                  <Exam {...{ t, d, set, anchor: extra }} />
                ) : step === 0 ? (
                  <Theory {...{ t }} />
                ) : step === 1 ? (
                  <Lab {...{ t, Workspace, save, a: record }} />
                ) : step === 2 ? (
                  <Example {...{ t }} />
                ) : (
                  <>
                    <Practice
                      t={t}
                      d={d}
                      set={set}
                      i={stageId}
                      go={(i) => {
                        location.hash = href(t.key, 5) + '/' + i
                      }}
                    />
                    {step === 5 && (
                      <Recall
                        t={t}
                        a={record}
                        save={save}
                      />
                    )}
                  </>
                )}
              </div>
              <div className="routeNav">
                <a className="act plain" href={step ? href(t.key, step - 1) : href(prev?.key)}>
                  <ArrowLeft />
                  {step ? '上一步' : prev ? '上一项' : '总览'}
                </a>
                <a
                  className={
                    'act ' +
                    ((!t.items && step < 3) ||
                    (t.items && record.submitted) ||
                    (step >= 3 && pass(t, stageId, d))
                      ? 'solid'
                      : '')
                  }
                  href={target}
                >
                  {forward ? stages[step + 1] : next ? '下一项' : '查看学习记录'}
                  <ArrowRight />
                </a>
              </div>
            </>
          )}
        </article>
      </main>
    </div>
  )
}
