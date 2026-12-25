import { day1 } from './day1.js'
import { day2 } from './day2.js'
import { day3 } from './day3.js'
import { start, models, close1, open2, close2, open3, final } from './assess.js'
import { result, yn } from './lib.js'
import { transfer } from './transfer.js'
export const stages = ['讲解', '图形实验', '例题', '带练', '独立练习', '复测']
export const days = [
  ['消费者如何选择', '用预算和偏好推出需求，再从目标效用倒推支出。', [start, ...day1, close1]],
  ['条件改变后如何调整', '从 16 元餐费出发，研究价格、时间与风险怎样改变选择。', [open2, ...day2, close2]],
  ['企业、市场与福利', '从同一条等值线推到供给曲线，比较竞争和垄断。', [open3, ...day3, models, final]],
].map(([title, goal, rows], i) => {
  let mins = 0
  return {
    title,
    goal,
    rows: rows.map((t, j) => {
      const key = t.key ?? t.id
      const slot = { ...t, key, day: i, num: j + 1, offset: mins }
      if (t.tasks) {
        const [label, ok, reason] = transfer[key]
        slot.tasks = t.tasks.map((task, k) =>
          k === 3 ? { ...task, parts: [...task.parts, yn('换个条件 · ' + label, ok, reason)] } : task,
        )
      }
      mins += t.minutes
      return slot
    }),
  }
})
export const all = days.flatMap((d) => d.rows)
export const find = (key) => all.find((t) => t.key === key)
export const href = (key = '', step = 0) => '#study/' + key + (step ? '/' + step : '')
export const attempt = (t, i, data) => data[t.key + ':' + i] || {}
export const pass = (t, i, d) => attempt(t, i, d).last?.passed
export const completed = (t, d) =>
  t.items ? !!d[t.key]?.submitted : !!(pass(t, 2, d) && (pass(t, 3, d) || pass(t, 4, d)))
export const independentPass = (a) => !!a.first?.passed && !a.first.help
export function level(t, d) {
  const a = attempt(t, 2, d),
    b = attempt(t, 3, d),
    c = attempt(t, 4, d)
  if (independentPass(a) && independentPass(b)) return 'L5 · 独立迁移'
  if ([a, b, c].some(independentPass)) return 'L4 · 独立答对'
  if (pass(t, 1, d) || a.last?.passed || b.last?.passed || c.last?.passed) return 'L3 · 已练习'
  if (d[t.key]?.self) return 'L2 · 自评理解'
  if (d[t.key]?.seen) return 'L1 · 已打开'
  return '尚未验证'
}
export function issues(d) {
  const rows = []
  for (const t of all) {
    if (t.items) {
      const record = d[t.key]
      if (record?.submitted)
        t.items.forEach(({ id, title, task }, j) => {
          const r = result(task, (record.first?.answers ?? record.answers)[j] || [])
          const fixed = result(task, record.answers[j] || []).passed
          if (!r.passed || !fixed) {
            const first = r.passed ? result(task, record.answers[j] || []).first : r.first
            const concept = task.parts[first][4] || id
            rows.push({
              t,
              key: t.key + ':' + j,
              label: title,
              first: task.parts[first][0],
              id: concept,
              step: 0,
              anchor: j,
              fixed,
            })
          }
        })
    } else {
      for (let i = 1; i <= 4; i++) {
        const a = attempt(t, i, d)
        if (a.first && (!a.first.passed || !a.last?.passed))
          rows.push({
            t,
            key: t.key + ':' + i,
            label: ['', '带练', '独立练习', '复测', '补测'][i],
            first: t.tasks[i].parts[a.first.passed ? a.last.first : a.first.first][0],
            id: t.key,
            step: Math.min(i + 2, 5),
            fixed: a.last?.passed,
          })
      }
    }
  }
  return rows
}

export const prompts = [
  '谁在做决策？他能选什么？哪些条件是给定的？',
  '哪条限制必须满足？写成等式时需要什么理由？',
  '要优化哪个量或比较什么变化？第一行怎么写？',
]
export const recallKeys = [
  [
    '若产能卡在上升段，想增加产量却做不到，最大值落在右端点。',
    '严格递增变换保留最优束，但预算多一元产生的效用增量会改变。',
    '在价格为正、预算用尽、光滑且两种商品都买的内点，相切给出必要条件。',
    '例如 −4<2，平方后 16>4，顺序颠倒。',
    '单价变化绕另一个截距旋转，单独减收入使两截距同比缩小。',
    '份额乘收入得到金额，还要除以商品自己的价格才能得到数量。',
    '每元回报严格较低时，把任何正支出移给另一边都更好。',
    '比较 1/pᵧ 与 3/p_z，内层优先买回报高的一项，再与 2x 配平。',
    '在内点，x 的边际效用只取决于 x，价格不变时它的理想数量已确定。',
    '已经把最优数量代回原效用，剩下的外部条件只有价格和收入。',
    '固定目标效用，对支出按价格求偏导得到 Hicks 需求。Roy 用间接效用的两个偏导取负比值恢复普通需求。',
  ],
  [
    '同样的钱买到的商品少了。先给足补偿再拿走，第二段记录这种购买力变化。',
    '消费者本来就有 16 元，应只加 24 元。',
    '自身替代项非正，正常品的购买力项也非正，正消费下后者严格负。低档品也可能因替代项占优而涨价少买。',
    '不能。只要 A→B→C→A 就构成间接循环。',
    '维持旧效用允许改买相对便宜的商品，旧购物单只是可行方案之一。',
    '按旧束交易时卖出的部分收入增加。新预算仍买得起旧束且有余钱。',
    '闲暇与工时共 24。若最优候选超过 24，就在 24 小时闲暇处检查。',
    '不能。加息改变消费相对价格和可支配资源，借款者与储蓄者响应不同。',
    '储藏物只有一部分留到未来，损耗部分已经消失。',
    '凹效用下，期望财富的效用高于有风险时的期望效用，顺序不能交换。',
    '天气是共同的。先算同一状态总收入，再取非线性效用，才能体现分散化。',
    '原收入已经有 16，恢复满意只需要另外补足差额。',
    '弹性还乘了 p/Q。沿直线移动，这个比例一直在变。',
  ],
  [
    '在两要素均为正、技术光滑的内点成本最小化时。',
    '能。两指数各小于 1 但和大于 1 即可。',
    '给定的目标效用换成目标产量。',
    '加法下两种要素能彼此代替，可以只用一种。',
    '给定的资本规模不一定正好是该产量的长期最优选择。',
    '最佳外部工资已经计入成本，留下和离开经济收益相同。',
    '工资是成本的正项、利润的负项。两者还要区分固定产量和可调产量。',
    '继续生产。两者都付固定费，生产可少亏 16。',
    '两厂接受同一市场价，各自提供不同数量，应在同一价格上加数量。',
    '还要满足自由进入的零经济利润条件和市场需求。',
    'MR 还扣掉旧销量降价的损失，售价要在需求曲线上读。',
    '还有一部分原本有利的交易消失，形成无谓损失。',
    '在相同正边际成本的内点，需求弹性绝对值更大的一组加成比例更低。',
  ],
]
for (const [i, d] of days.entries())
  d.rows.filter((t) => !t.items).forEach((t, j) => (t.recallKey = recallKeys[i][j]))
