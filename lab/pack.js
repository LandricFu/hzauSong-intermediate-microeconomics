// 构建成双击即可打开的离线页面，避免 file:// 的模块跨域限制。
import { readFileSync as read, writeFileSync } from 'node:fs'
const get = (f) => read('.build/' + f, 'utf8')
let page = get('index.html')
const js = page.match(/<script[^>]+src="([^"]+\.js)"[^>]*><\/script>/)
const css = page.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/)
if (!js || !css) throw Error('Vite 输出结构改变，请检查资源引用')
page = page.replace(js[0], '').replace(css[0], () => '<style>' + get(css[1]) + '</style>')
page = page.replace(
  '</body>',
  () => '<script>' + get(js[1]).replaceAll('</script', '<\\/script') + '</script></body>',
)
const notices = read('../THIRD_PARTY_NOTICES.txt', 'utf8')
const license = read('../LICENSE', 'utf8')
const credit = '中级微观经济学 · 微观实验室项目贡献者 | Teaching materials CC BY-NC 4.0 https://creativecommons.org/licenses/by-nc/4.0/'
const legal = [credit, license, notices].join('\n').replaceAll('-->', '-- >')
writeFileSync('../index.html', page.replace('<html', () => '<!--\n' + legal + '\n-->\n<html'))
console.log('已生成 ../index.html')
