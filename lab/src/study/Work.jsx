import React, { useState, useEffect } from 'react'
import {
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  RotateCcw,
  Clock3,
  BookOpen,
} from '../icons.js'
import { MathText } from '../MathText.jsx'
import { result, pretty } from './lib.js'
import { attempt, href, find, level, prompts } from './path.js'
const fieldTip = '数值可填分数或小数，非整除保留至少两位小数。比例可填 0.5、1/2 或 50%。'
function solution([label, target, why], i) {
  return (
    <li key={i}>
      <div className="stepAsk">
        <h4>
          {label} <b>{pretty(target)}</b>
        </h4>
      </div>
      <MathText value={why} />
    </li>
  )
}
export function Example({ t }) {
  const { prompt, parts } = t.tasks[0]
  const [shown, setShown] = useState(1)
  const reveal = (n) => {
    setShown(n)
  }
  return (
    <div className="paper">
      <h2>从题干到第一行</h2>
      <p className="stem">
        <MathText value={prompt} />
      </p>
      <details>
        <summary>读题时先想这三个问题</summary>
        {prompts.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </details>
      <p>
        <strong>先列式　</strong>
        {t.hint}
      </p>
      <ol className="working">{parts.slice(0, shown).map((part, i) => solution(part, i))}</ol>
      {shown < parts.length ? (
        <div className="row wrap">
          <button className="primary" onClick={() => reveal(shown + 1)}>
            下一步 · {parts[shown][0]} <ArrowRight />
          </button>
          <button className="link" onClick={() => reveal(parts.length)}>
            看完整解析
          </button>
        </div>
      ) : (
        <button className="link" onClick={() => reveal(0)}>
          <RotateCcw />
          盖住过程，自己重算
        </button>
      )}
    </div>
  )
}
function Fields({ task, values = [], onChange, report }) {
  const r = report && result(task, values)
  return (
    <div className="fieldGroup">
      <p className="stem">
        <MathText value={task.prompt} />
      </p>
      {task.parts.map(([label, target, why, options], i) => {
        const v = values[i] ?? ''
        const change = (x) =>
          onChange((previous) => {
            const arr = [...(previous || [])]
            arr[i] = x
            return arr
          })
        return (
          <div key={i} className={'part ' + (report ? (r.marks[i] ? 'hit' : 'miss') : '')}>
            <div className="partRow">
              <span>
                <i>{i + 1}.</i> {label}
              </span>
              {report ? (
                <b>
                  {v || '未答'} {r.marks[i] ? '✓' : '✗'}
                </b>
              ) : options ? (
                <div className="row wrap">
                  {options.map((o) => (
                    <button key={o} type="button" aria-pressed={v === o} onClick={() => change(o)}>
                      {o}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  aria-label={label}
                  placeholder="填写数值"
                  autoComplete="off"
                  maxLength={36}
                  value={v}
                  onChange={(e) => change(e.target.value)}
                />
              )}
            </div>
            {report && (
              <p>
                {!r.marks[i] && <strong>参考答案 {pretty(target)}　</strong>}
                <MathText value={why} />
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
const judge = (r, used) => (!r.passed ? '需要订正' : used ? '提示后答对' : '首次独立答对')
export function Practice({ t, i, d, set, go }) {
  const a = attempt(t, i, d),
    key = t.key + ':' + i,
    task = t.tasks[i]
  const answers = a.answers || [],
    submitted = !!a.report
  const update = (patch) => set(key, patch)
  function submit(e) {
    e.preventDefault()
    const r = result(task, answers)
    update({
      report: true,
      last: r,
      first: a.first || { ...r, answers, help: !!a.help },
      count: (a.count || 0) + 1,
    })
    window.scrollTo(0, 0)
  }
  return (
    <form className="paper" onSubmit={submit}>
      <h2>{['', '跟着提示完成', '独立作答', '换条件复测', '第二组复测'][i]}</h2>
      {submitted ? (
        <div role="status" className={'notice ' + (a.last.passed ? '' : 'amber')}>
          <strong>
            {a.last.passed
              ? a.count > 1
                ? '订正后答对'
                : judge(a.last, a.help)
              : '先看第 ' + (a.last.first + 1) + ' 问 · ' + task.parts[a.last.first][0]}
            　{a.last.score} / {task.parts.length}
          </strong>
          <p>
            {a.last.passed
              ? i === 1
                ? '下一题请独立作答。'
                : i === 2
                  ? '换一组条件，再检查方法是否能迁移。'
                  : level(t, d)
              : '先找出列式、计算或边界判断中的第一个问题，再盖住答案重做。'}
          </p>
        </div>
      ) : (
        <>
          <small>{fieldTip} 不会的可留空，提交后看解析。</small>
          {i === 1 && (
            <div className="promptHint">
              {a.help ? (
                <p>
                  <strong>起手提示　</strong>
                  {t.hint}
                </p>
              ) : (
                <button type="button" onClick={() => update({ help: true })}>
                  <Lightbulb />
                  给我第一步
                </button>
              )}
            </div>
          )}
        </>
      )}
      <Fields
        task={task}
        values={answers}
        report={submitted}
        onChange={(change) => update((prev) => ({ answers: change(prev.answers) }))}
      />
      {submitted ? (
        <div className="row wrap">
          <button
            type="button"
            onClick={() => {
              update({ report: false, answers: [], help: false })
              window.scrollTo(0, 0)
            }}
          >
            <RotateCcw />
            遮住解析重做
          </button>
          {!a.last.passed && (
            <a className="act" href={href(t.key, 2)}>
              回看例题
            </a>
          )}
          {i === 3 && (
            <button type="button" onClick={() => go(4)}>
              {attempt(t, 4, d).report ? '查看补测' : '换一组数据补测'}
            </button>
          )}
          {i === 4 && (
            <button type="button" onClick={() => go(3)}>
              回到第一组复测
            </button>
          )}
        </div>
      ) : (
        <button key="submit" className="primary" type="submit">
          提交并核对 <CheckCircle2 />
        </button>
      )}
      {a.first && (
        <p className="firstInfo">
          首次记录 · {judge(a.first, a.first.help)}　{a.first.score}/{task.parts.length}　累计作答 {a.count}{' '}
          次
        </p>
      )}
    </form>
  )
}
function Timer({ start }) {
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const sec = Math.max(0, Math.floor((now - start) / 1000))
  return (
    <div className="clock">
      <Clock3 size={17} />
      已用 {Math.floor(sec / 60)} 分 {String(sec % 60).padStart(2, '0')} 秒 ·{' '}
      {sec < 4500 ? '建议 75 分钟交卷' : '请预留订正时间'}
    </div>
  )
}
export function Exam({ t, d, set, anchor }) {
  const a = d[t.key] || {},
    report = !!a.submitted,
    answers = a.answers || []
  const patch = (x) => set(t.key, x),
    [confirm, ask] = useState(false)
  const total = t.items.reduce((s, x) => s + x.task.parts.length, 0)
  const filled = t.items.reduce(
    (s, x, j) => s + x.task.parts.filter((_, i) => answers[j]?.[i]?.trim()).length,
    0,
  )
  const marks = t.items.map((x, i) => result(x.task, answers[i] || []))
  const points = marks.reduce((s, r) => s + r.score, 0)
  const errors = t.items.filter((_, i) => !marks[i].passed)
  const isFinal = t.id === 'final'
  useEffect(() => {
    if (report && anchor !== undefined) document.getElementById('item-' + anchor)?.scrollIntoView()
  }, [anchor, report])
  function submit() {
    if ((filled < total || (t.writing && !a.writing?.trim())) && !confirm) {
      ask(true)
      return
    }
    const stamp = Date.now()
    patch({
      submitted: stamp,
      answers,
      first: a.first ?? { points, total, answers, help: !!a.help },
      count: (a.count || 0) + 1,
    })
    ask(false)
    window.scrollTo(0, 0)
  }
  return (
    <div className="paper exam">
      <p>{t.lead}</p>
      {isFinal &&
        !report &&
        (!a.start ? (
          <button className="primary begin" onClick={() => patch({ start: Date.now() })}>
            开始限时作答 <Clock3 />
          </button>
        ) : (
          <Timer start={a.start} />
        ))}
      {(!isFinal || a.start || report) && (
        <>
          {report ? (
            <div className="notice" role="status">
              <h3>
                答对 {points} / {total} 小问 · {Math.round((100 * points) / total)}%{' '}
                {isFinal && ' · 用时 ' + Math.ceil((a.submitted - a.start) / 60000) + ' 分钟'}
              </h3>
              <p>
                首次 {a.first.points}/{total}
                {a.first.help && '（用过提示）'}　已提交 {a.count} 次。
                {errors.length ? '从下方错题回到对应讲解，之后再闭卷重做。' : '客观小问全部答对。'}
              </p>
              {t.id === 'models' && <p>列式目标 85%，本轮{points >= 9 ? '达标' : '继续补练'}。</p>}
              {isFinal && <p>卷面仅统计客观小问，下面的简答需要自行对照。</p>}
            </div>
          ) : (
            <small>
              {t.items.length} 道题 · {total} 个小问　{fieldTip} 整组交卷后显示解析。
            </small>
          )}
          {t.items.map(({ id, title, task }, j) => (
            <section className="examItem" id={'item-' + j} key={j} data-study-item={j}>
              <div className="stepAsk">
                <h3>
                  {j + 1}　{title}
                </h3>
              </div>
              <Fields
                task={task}
                values={answers[j] || []}
                onChange={(change) => {
                  patch((prev) => {
                    const rows = [...(prev.answers || [])]
                    rows[j] = change(rows[j])
                    return { answers: rows }
                  })
                  ask(false)
                }}
                report={report}
              />
              {report && !marks[j].passed && (
                <div className="repair">
                  <p>
                    先订正「{task.parts[marks[j].first][0]}」。
                    {find(task.parts[marks[j].first][4] || id).hint}
                  </p>
                  <a className="act" href={href(task.parts[marks[j].first][4] || id)}>
                    <BookOpen size={16} />
                    {find(task.parts[marks[j].first][4] || id).title}
                  </a>
                </div>
              )}
            </section>
          ))}
          {t.writing && (
            <section className="examItem" data-study-item="writing">
              <div className="stepAsk">
                <h3>简答 · 独立复述</h3>
              </div>
              <p>{t.writing[0]}</p>
              {report ? (
                <>
                  <p className="stem">{a.writing || '尚未作答'}</p>
                  <p>
                    <b>核对要点　</b>
                    {t.writing[1]}
                  </p>
                </>
              ) : (
                <textarea
                  aria-label="简答"
                  value={a.writing || ''}
                  onChange={(e) => patch({ writing: e.target.value })}
                />
              )}
            </section>
          )}
          {report ? (
            <button
              onClick={() => {
                patch({ submitted: 0, start: 0, answers: [], writing: '', help: false })
                window.scrollTo(0, 0)
              }}
            >
              <RotateCcw />
              重新作答，保留首次成绩
            </button>
          ) : (
            <>
              <div className="row wrap">
                <button className="primary" onClick={submit}>
                  {confirm ? '确认交卷' : '提交整组'} <CheckCircle2 />
                </button>
                <span>
                  已填 {filled} / {total} 小问
                </span>
              </div>
              {confirm && (
                <div role="alert" className="notice amber">
                  还有内容未填写，未答客观题会记为错题。确认交卷可查看完整解析。
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
