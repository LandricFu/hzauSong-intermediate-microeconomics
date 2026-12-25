import foundations from './foundations.js'
import choice from './choice.js'
import changes from './changes.js'
import producers from './producers.js'
import markets from './markets.js'

export const guides = {}
for (const chapter of [foundations, choice, changes, producers, markets]) {
  let guide
  for (const line of chapter.trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
    if (line.startsWith('#')) {
      const id = line.slice(1, 4)
      if (guides[id]) throw Error('重复模型 ' + id)
      guide = guides[id] = { aim: line.slice(5), terms: [], steps: [], check: '' }
    } else if (line.startsWith('!')) {
      guide.check = line.slice(1)
    } else if (line.startsWith('>')) {
      const [title, why, ...formulas] = line.slice(1).split('|')
      guide.steps.push({ title, why, formulas })
    } else {
      const [term, english, meaning, ...extra] = line.split('|')
      if (extra.length) throw Error('名词字段过多 ' + term)
      guide.terms.push({ term, english, meaning })
    }
  }
}
