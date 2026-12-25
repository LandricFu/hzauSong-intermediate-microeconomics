// npm run notes updates the 15 Markdown chapters using the same models as the lab.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { book, chapterNames, chapters } from './src/knowledge.js'
import { guides } from './src/notes/index.js'
import { checks } from './src/checks.js'
import { compute } from './src/models.js'

const titles = [
  ['tools', '一家食堂每天最多能做 4 份套餐。利润函数在 6 份处达到峰值，该按哪个数量安排备料？先画出可行区间，再讨论导数。'],
  ['preferences', '如果两杯咖啡配一份奶，多出的咖啡还有用吗？先学会用曲线描述偏好，再把斜率翻译成愿意放弃的数量。'],
  ['demand', '同样的 100 元，有人只买便宜的商品，有人坚持两样一起买。把能买的范围和喜欢的搭配放在同一张图上，就能看出差别。'],
  ['substitution', '午餐涨价后少买了几份？要分清相对价格与购买力的作用，关键在于怎样选中间那个消费束。'],
  ['revealed', '没有效用函数，只有两张购物小票和当时的价格。用每次的价格算两只篮子的开销，找出消费者真正放弃过哪些选择。'],
  ['endowment', '工资提高让休息更贵，也能让人用更短的工时挣够生活费。这两种力量什么时候方向相反？'],
  ['time', '今天拿 100 元和明年拿 110 元，哪一个更好？把两笔钱换到同一时点，再检查借贷约束。'],
  ['risk', '面对同一笔可能发生的损失，有人愿意花高于平均赔款的钱买保险。先分别计算各状态的效用，再反推出等价的确定金额。'],
  ['welfare', '给多少钱才能补回涨价前的生活水平？改变计价时点，就会得到另一种福利尺度。以下涉及损失的例子先把损失记正。'],
  ['elasticity', '降价会卖出更多，但总收入一定增加吗？先在同一价格上把各人的购买量相加，再比较两个百分比。'],
  ['production', '增添一名工人与同时翻倍工人和机器有何不同？前者沿着给定设备条件考察产量，后者改变整个生产规模。'],
  ['cost', '工厂接到固定数量的订单，工资突然上涨。先保持交货量不变，找出成本最低的投入组合，再看规模变化会带来什么。'],
  ['profit', '店铺账面有盈余，店主却决定关店。把自有房屋和自己的时间也按最佳替代用途计价，再比较经营和退出。'],
  ['supply', '商店短期亏损还要营业吗？比较开门与关门时各自能省下的成本，再把单厂选择加总成行业供给。'],
  ['monopoly', '独家卖家降价多卖一件，也可能让原来能卖出去的每一件少收钱。先求多卖一件带来的净收入，再决定产量和价格。'],
]
const figures = {
  D01:[1], D03:[2], D04:[3,4], D05:[5], D02:[6], D08:[7], S06:[8], S04:[9],
  R01:[10], R02:[11], R04:[12], E02:[13], E03:[14], T01:[15], T02:[16], T03:[17],
  U03:[18,19], U08:[20], W03:[21], A01:[22], A02:[23], F01:[24], F02:[25],
  C01:[26], C05:[27], B04:[28],
}
const captions = [
  '改收入时看两轴截距，改单价时看固定的截距', '相切点和两种商品的支出份额',
  '完全替代的角点与整条线上的多解', '完全互补的拐点', '拟线性偏好的收入门槛',
  '分段价格使预算线改变斜率', '从最优消费束反推最低支出', 'Hicks 和 Slutsky 的两个中间点',
  '正常品、低档品与吉芬品对涨价的反应', '用两次选择检验 WARP', '用关系链检验 SARP',
  '用两期价格给同一篮子计价', '禀赋涨价时的三项效应', '工资提高与劳动供给向后弯曲',
  '利率变动时预算线绕禀赋点旋转', '借贷利率不同时的拐点', '储藏的内点解和边界解',
  '在效用曲线上读出确定性等值和风险贴水', '最高保费与可交易区间', '对每种天气下的组合收入求效用',
  '用两种价格衡量同一次福利变化', '市场需求按数量加总', '斜率、弹性、总收益与边际收益',
  '三种生产技术对应的等产量线', '区分边际产量递减和规模报酬', '固定产量下的条件要素需求',
  '短期成本曲线与长期包络', '工资变动后先固定产量，再调整产量',
]
const pad = n => String(n).padStart(2, '0')
const file = i => pad(i+1) + '-' + titles[i][0] + '.md'
const link = i => '[' + chapterNames[chapters[i]] + '](' + file(i) + ')'
const plain = t => String(t).replaceAll('*','\\*').replaceAll('<','&lt;')
const block = eq => '```math\n' + eq + '\n```'
mkdirSync('../notes', { recursive: true })
for (const [i, key] of chapters.entries()) {
  const group = book.filter(c => c.chapter === key)
  const nav = [i && '上一章 ' + link(i-1), '[课程目录](../README.md)',
    i + 1 < chapters.length ? '下一章 ' + link(i+1) : '[综合练习](../practice/problems.md)'].filter(Boolean).join(' · ')
  const lines = ['# ' + pad(i+1) + '　' + chapterNames[key], nav, titles[i][1],
    group.map(c => '- [' + c.id + '　' + c.name + '](#' + c.id.toLowerCase() + ')').join('\n'),
    '> 打开下载包中的 `index.html`，搜索本节编号即可调节参数。文中算例使用自由实验的默认设置，结果可能经过四舍五入。配图独立给出条件，读图时以图内标注为准。']
  for (const c of group) {
    const id = c.id
    const g = guides[id], example = compute(id)
    const [question, right, wrong, why] = checks[id]
    lines.push('---', '<a name="' + id.toLowerCase() + '"></a>', '## ' + id + '　' + c.name,
      '**' + c.ask + '**', g.aim)
    for (const number of figures[id] || []) {
      const path = '../figures/F' + pad(number) + '.svg'
      if (!existsSync(path)) throw Error('缺少配图 ' + path)
      lines.push('![' + captions[number-1] + '](' + path + ')', '*图 ' + pad(number) + '　' + captions[number-1] + '*')
    }
    lines.push('### 关键词', g.terms.map(t => '- **' + t.term + '**（' + t.english + '）　' + t.meaning).join('\n'),
      '### 推导')
    g.steps.forEach((s,j) => lines.push('**' + (j+1) + '. ' + s.title + '**　' + s.why, ...s.formulas.map(block)))
    const params = c.params.map(p => p.label + ' = ' + (p.labels?.[p.value] ?? p.value)).join('，')
    const answer = example.results.map(([k,v]) => k + ' ' + v).join('，')
    lines.push('**验算**　' + g.check, '### 动手试一试', plain(params)+'。', plain(example.steps),
      '**默认结果**　' + plain(answer), '**改变条件**　' + plain(c.tip))
    const choices = c.index%4<2 ? [right,wrong] : [wrong,right]
    lines.push('### 自测', plain(question), 'A. '+plain(choices[0])+'  \nB. '+plain(choices[1]),
      '<details>\n<summary>查看答案和理由</summary>\n\n**' + (choices[0] === right ? 'A' : 'B') +
       '　' + plain(right) + '**　' + plain(why) + '\n\n</details>')
  }
  lines.push('---',nav)
  writeFileSync('../notes/'+file(i),lines.join('\n\n')+'\n')
}
console.log('已生成',chapters.length,'章，',book.length,'个实验讲义与自测。')
