# hzauSong-intermediate-microeconomics

该项目数据来源自2026-27秋季学期，华中农业大学宋长鸣老师的中级微观经济学课堂回放/课件（原始课件著作权属何坪华老师），经gpt 6.3astra处理总结。
包含skill.md，知识库，本地模型（4b/8b）

**本仓库仅限学习交流使用，不可商用盈利**

华中农业大学的同学，如果不想选课但是想学中级微观经济学，或者选了中微但是没有听课的（为什么不听课，难道你也和我一样吗），欢迎安装使用
你可以给你的ai agent，比如DSH，Codex，Antigravity等等，安装该skill，也可以给他安装该知识库

你甚至可以给自己电脑本地部署模型，基于qwen的开源中文模型，经由6.3astra训练微调十余小时，有4b/8b两个版本，内存8GB的电脑优先用4b的版本，16GB的电脑4b/8b都可以，24GB及以上的电脑推荐配置8b模型

**本人正在学习如何调教ai，所以成果可能有诸多不完善，有不足之处欢迎通过2911329680@qq.com联系我**

以下是使用方法：

**[读第一章](notes/01-tools.md) · [做入门例题](practice/basics.md) · [下载打印卷](practice/problems.pdf) · [用 CourseMind 查讲义](coursemind/README.md)**

## 下载本地微调模型

### Windows x64（Intel / AMD）

**[Windows 4B](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/CourseMind-4B-Windows-x64-v1.2.0.zip) · [Windows 8B](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/CourseMind-8B-Windows-x64-v1.2.0.zip)** · [安装与排错](WINDOWS.md) · [发布页](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/tag/v1.2.0) · [SHA-256 校验值](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/SHA256SUMS-Windows.txt)

建议先用 4B。下载后选择「全部解压」，进入解压后的文件夹，双击 `CourseMind.cmd`。第一次需要联网下载运行环境（约 39 MB）和对应的底座（4B 约 2.50 GB，8B 约 5.03 GB）。不需要预装 Python 或独立显卡。建议 16 GB 内存，4B 预留 7 GB 磁盘空间，8B 预留 10 GB。

看到「LoRA 48/48 · scale=1 · CPU」和「你 ›」后，可以问「D03 为什么内点最优要求每元边际效用相等？」。输入 `/来源` 查看讲义位置，输入 `/退出` 结束。安装后可断网双击同一个文件启动。

### Apple 芯片 Mac

**[下载 4B 版](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.1.0/CourseMind-4B-Mac-v1.1.0.zip) · [下载 8B 版](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.1.0/CourseMind-8B-Mac-v1.1.0.zip) · [安装与排错](LOCAL-MODELS.md) · [发布页与校验值](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/tag/v1.1.0)**

Mac 版仅适用于 **Apple 芯片 Mac**，安装脚本要求 macOS 15 或更高版本。建议从 4B 开始。上面的内存建议仅供选型，实测机器为 32 GB Apple 芯片 Mac，macOS 27.4。未在 8 GB、16 GB 或 24 GB 机器上验证。系统内存紧张时会自动停止，请先退出其他高负载程序，一次只运行一个版本。

1. 任选一个安装包，解压后双击 `CourseMind.command`。仓库的 Code → Download ZIP 仅包含学习资料与实验室，安装本地模型请用上方链接。
2. ZIP 内含 R29 微调适配器、运行脚本及公开讲义节选。首次联网自动安装独立环境并从 Hugging Face 下载对应的 Qwen 底座（4B 约 2.28 GB，8B 约 4.62 GB）。后续可离线启动。网络中断可重新打开以续传。
3. 看到「LoRA 48/48 · 已禁网」后输入「D03 为什么内点最优要求每元边际效用相等？」。输入 `/预算 100 20 10` 可用程序独立验算，输入 `/退出` 结束。模型可能算错，请对照讲义。

不安装模型也可以直接[打开在线实验室](https://landricfu.github.io/hzauSong-intermediate-microeconomics/)或阅读讲义。学生版不含课堂原始文件、私人索引或训练数据。

## 先试一个问题

你有 100 元，两种商品单价都是 10 元，偏好为 $u(x,y)=\sqrt{xy}$。原来各买 5 件。现在只有第一种商品涨到 20 元，第二种也要少买吗？

1. 在 GitHub 仓库首页选择 **Code → Download ZIP**。解压后，用浏览器打开最外层的 **`index.html`**。无需安装软件包、注册账号或配置密钥。
2. 在左侧目录搜索 **D03**，点击「效用最大化」。点「重置」，只把「商品 1 价格」从 10 调到 20，观察橙色预算线和绿色最优点。
3. 点「公式推导」检查每种商品花了多少钱，再用「随堂自测」检验自己的判断。只想读文字可以直接看 [D03 的分步推导](notes/03-demand.md#d03)。

<details>
<summary>展开答案</summary>

新组合是 $(2.5,5)$。等权柯布–道格拉斯偏好让两种商品各占一半预算。第一种单价翻倍，50 元只能买 2.5 件。第二种单价没变，50 元仍能买 5 件。回代得到 $20\times2.5+10\times5=100$。

如果把效用改成 $\min\{x,y\}$，两种数量还会这样变化吗？试着用[完全互补的拐点](notes/03-demand.md#d04)重算一次。

</details>

![D03 效用最大化实验。初始预算线与无差异曲线在 (5, 5) 相切，右边可以调价格和收入。](figures/lab.png)

## 按自己的进度学

| 想做什么 | 从哪里开始 |
| --- | --- |
| 第一次自学 | 依次读数学基础、偏好、消费者选择，配合 [14 道入门例题](practice/basics.md)。每题先写一行，再展开解析。 |
| 有人带着练 | 打开 `index.html`，点「分步学习」。三个单元共 37 节主题课和 7 组训练，可以分次完成。先预测图形，再做带练、独立练习和复测。 |
| 查公式或画图 | 在下面找章节，或在实验室按编号、中文名、英文术语搜索 90 个模型。每节有推导、默认算例和一道自测。 |
| 练完整题目 | [A、B、C 三套自编综合练习](practice/problems.md) 共 87 题，做完再看[参考解析](practice/solutions.md)。纸笔练习可分别下载 [试题 PDF](practice/problems.pdf) 和 [解析 PDF](practice/solutions.pdf)。 |
| 查错因或追问某一步 | 查看[学习助手用法](coursemind/README.md)。可以离线搜索讲义，也可以让已有的对话助手按本项目的讲解规则辅导。 |

## 讲义目录

每节标题前的编号也是实验室的搜索词。图解穿插在对应小节，点击图片可单独查看。章节按本项目的学习顺序编号。

| 章 | 讲义 | 可以先试的实验 |
| --- | --- | --- |
| 01 | [数学基础](notes/01-tools.md) | [M02](notes/01-tools.md#m02)　产能有限时，导数为零的点还可行吗？ |
| 02 | [偏好与效用](notes/02-preferences.md) | [P03](notes/02-preferences.md#p03)　愿意拿多少商品 2 换一件商品 1？ |
| 03 | [消费者选择](notes/03-demand.md) | [D04](notes/03-demand.md#d04)　什么时候要找角点或拐点？ |
| 04 | [收入效应与替代效应](notes/04-substitution.md) | [S06](notes/04-substitution.md#s06)　保持原效用和买回原组合，哪个更贵？ |
| 05 | [显示偏好](notes/05-revealed.md) | [R01](notes/05-revealed.md#r01)　两次选择是否互相矛盾？ |
| 06 | [禀赋与劳动供给](notes/06-endowment.md) | [E03](notes/06-endowment.md#e03)　涨薪会让人多工作吗？ |
| 07 | [跨期选择](notes/07-time.md) | [T01](notes/07-time.md#t01)　利率怎样改变消费机会？ |
| 08 | [不确定性与风险](notes/08-risk.md) | [U03](notes/08-risk.md#u03)　为消除风险最多愿意付多少？ |
| 09 | [消费者福利](notes/09-welfare.md) | [W03](notes/09-welfare.md#w03)　CV 和 EV 为什么不同？ |
| 10 | [市场需求与弹性](notes/10-elasticity.md) | [A02](notes/10-elasticity.md#a02)　降价会增加总收益吗？ |
| 11 | [生产技术](notes/11-production.md) | [F02](notes/11-production.md#f02)　边际产量递减和规模报酬递增能同时出现吗？ |
| 12 | [成本最小化](notes/12-cost.md) | [C01](notes/12-cost.md#c01)　工资上涨后，怎样调整投入？ |
| 13 | [利润最大化](notes/13-profit.md) | [B01](notes/13-profit.md#b01)　怎样给自己的时间计价？ |
| 14 | [厂商与行业供给](notes/14-supply.md) | [Q01](notes/14-supply.md#q01)　企业亏损了，为什么还要开工？ |
| 15 | [垄断与定价](notes/15-monopoly.md) | [N06](notes/15-monopoly.md#n06)　运输费怎样限制两地价差？ |

**读题时先核对条件。** 讲义算例使用自由实验的默认值。图解、分步练习和综合卷会换数据。例如 S02 和 S03 自由实验中第二种商品单价为 2.5，分步练习中为 1。MRS 和 TRS 一般用正的放弃量表示，曲线斜率另带负号。福利题先确认按损失还是增益记正。

**学习进度保存在本机。** 浏览器会在允许时保存收藏、作答和错题。切换浏览器、移动文件、使用隐私窗口或清除站点数据，都可能使进度不可见。共用设备上请勿在复述框填写私人信息。GitHub 文件预览只展示 HTML 源码，互动时请用下载包根目录的 `index.html`。

## 参与维护

发现错误时，欢迎在 Issue 中写明章节或实验编号、输入参数、实际结果和你的推导。新增练习请附题设、答案、推导与适用条件。请只提交可公开的原创或已获授权材料，避免上传课堂录音、课件截图和个人信息。

<details>
<summary>源码结构与本地构建</summary>

| 路径 | 内容 |
| --- | --- |
| [notes/](notes/) | 15 章 Markdown 讲义，含中英文术语、推导、算例与折叠自测 |
| [figures/](figures/) | 28 张 SVG 图解及实验室预览图 |
| [practice/](practice/) | 入门例题、三套综合练习和单独的解析 |
| [lab/](lab/) | React 实验室、计算模型、分步练习、自动测试与构建脚本 |
| [coursemind/](coursemind/) | 公开版教学规则和 Python 本地检索工具 |

仅修改程序或重新生成讲义时需要 Node.js 22.12+ 和 npm。先在仓库根目录进入 `lab`。首次安装依赖通常需要联网。

```bash
cd lab
npm ci
npm test
npm run notes
npm run build
```

开发预览可用 `npm run dev`。修改术语或推导请编辑 [lab/src/notes/](lab/src/notes/)，修改章节引导与图解对应关系请编辑 [lab/notes.js](lab/notes.js)。`npm run notes` 会重写 `notes/` 下的分章讲义。`npm run build` 会重写根目录的离线页面。`lab/index.html` 是开发入口。

</details>

## 来源与许可

数据来源自2026-27秋季学期，华中农业大学宋长鸣老师的中级微观经济学课堂回放/课件（原始课件著作权属何坪华老师），经gpt 6.3astra处理总结。skill.md，知识库，本地模型均仅限于上述数据，学生在学习时需要结合老师上课所讲内容，包括但不限于考试题型，考试范围，知识点掌握要求等。

- 本项目原创代码采用[项目代码非商业许可](LICENSE)，允许非商业学习、修改与分享。
- 原创讲义、图解、题目及解析采用 [CC BY-NC 4.0](LICENSE-CONTENT.md)。分享时请署名、注明出处、附许可链接并标明改动。
- 如需将原创代码或学习资料用于商业用途，请通过上方邮箱联系仓库维护者 LandricFu，事先取得书面授权。
- 发布包中本项目有权授权的新增 LoRA 参数也适用非商业条款，商用须事先取得书面授权。Qwen 底座沿用 Apache-2.0 许可。
- 第三方程序与图标沿用[各自的许可](THIRD_PARTY_NOTICES.txt)。
