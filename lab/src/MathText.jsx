import React from 'react'
import katex from 'katex'

export function MathText({ value }) {
  return value
    .split(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\(.+?\\\)|\$[^$\n]+\$|\*\*[^*\n]+\*\*)/g)
    .map((p, i) => {
      if (i % 2 === 0) return p
      if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
      const block = p.startsWith('$$') || p.startsWith('\\['),
        k = p[0] === '$' && !block ? 1 : 2
      try {
        const html = katex.renderToString(p.slice(k, -k), {
          displayMode: block,
          output: 'mathml',
          trust: false,
          maxSize: 12,
          maxExpand: 400,
        })
        return (
          <span
            key={i}
            className={block ? 'mathblock' : 'math'}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )
      } catch {
        return p
      }
    })
}
