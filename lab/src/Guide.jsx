import React from 'react'
import { ArrowRight, ArrowDown } from './icons.js'
import { MathText } from './MathText.jsx'
import { guides } from './notes/index.js'

export function Guide({ lesson, glossary, switchTab, onExample }) {
  const { aim, terms, steps, check } = guides[lesson.id]
  return (
    <section className="guide">
      {!glossary && (
        <div className="guideNav">
          <span>{lesson.name} · {steps.length} 步推导</span>
          <button onClick={onExample}>跳到例题<ArrowDown /></button>
        </div>
      )}
      <p className="guideAim"><MathText value={aim} /></p>
      {glossary ? (
        <dl className="terms">
          {terms.map(({term, english, meaning}) => (
            <div key={term}>
              <dt>{term}<span lang="en">{english}</span></dt>
              <dd><MathText value={meaning} /></dd>
            </div>
          ))}
        </dl>
      ) : (
        <>
          <ol className="derivation">
            {steps.map(({title, why, formulas}, i) => (
              <li key={title}>
                <div className="stepHeading">
                  <h3><span>{i+1}</span>{title}</h3>
                </div>
                <p><MathText value={why} /></p>
                {formulas.map(eq => <MathText key={eq} value={'$$' + eq + '$$'} />)}
              </li>
            ))}
          </ol>
          <p className="guideCheck"><strong>核对结论</strong><MathText value={check} /></p>
        </>
      )}
      <div className="row guideLinks">
        <button onClick={() => switchTab(glossary ? 2 : 1)}>
          {glossary ? '看公式推导' : '回看名词解释'}<ArrowRight />
        </button>
      </div>
    </section>
  )
}
