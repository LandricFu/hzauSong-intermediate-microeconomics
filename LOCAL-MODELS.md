# CourseMind 微调版 · 中级微观经济学

本文介绍 Apple 芯片 Mac 版。使用 Windows x64 的同学请看 [Windows 安装指南](WINDOWS.md)。

## 第一次使用

1. 在苹果菜单的「关于本机」确认芯片为 Apple M 系列、系统为 macOS 15 或以上。建议先试 4B。4B 预留 7 GB 可用空间，8B 预留 10 GB。内存紧张请关闭其他应用。两个版本共用运行环境，分别下载底座，一次只运行一个版本。
2. 从 [GitHub Releases](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/tag/v1.1.0) 下载对应的 CourseMind ZIP，解压后把整个文件夹放在方便找到的位置。请保留原目录结构。GitHub 自动生成的 Source code 压缩包不含适配器。
3. 双击 **CourseMind.command**。首次运行会从 GitHub 获取固定版本的 uv，通过 uv 获取 Python 3.11，从 PyPI 安装锁定版本的 MLX 等依赖，再从 Hugging Face 下载指定版本的 4 位 Qwen 底座。4B 底座约 2.28 GB，8B 约 4.62 GB，另需运行环境流量。无需管理员密码、API 密钥或付费服务。
4. 等待出现 **LoRA 48/48 · 已禁网** 和「你 ›」。输入下方问题并回车。日后使用双击同一文件即可。底座和环境完整时可断网启动，若缺少底座文件会尝试重新下载。

如果 macOS 阻止打开，请先核实下载来源并校验 ZIP。确认可信后可在「系统设置 → 隐私与安全性」查看针对该文件的「仍要打开」选项。学校管理的设备请联系管理员。无需关闭系统安全保护。若解压工具未保留可执行权限，可在终端输入 `/bin/bash `（末尾留空格），再把 **CourseMind.command** 拖进去，回车。

## 用一个问题验收

> D03 我的收入是 100，效用为 √(xy)，两种商品单价都是 10，最优消费束是多少？

遇到格式明确的 √(xy) 问题或紧接着的价格变动，程序可能直接验算。显示「程序验算」时先核对提取的条件，显示「助教」时是模型生成。输入「D03 最优消费束为什么要考虑预算约束？请一句话说明」可单独测试模型。

先对照预算。两种商品各花 50 元，所以各买 5 件。继续问「如果只有第一种涨到 20 呢？」此时第一种买 2.5 件，第二种仍买 5 件。用 [微观实验室](https://landricfu.github.io/hzauSong-intermediate-microeconomics/) 的 D03 复核。

| 输入 | 用途 |
| --- | --- |
| `/预算 100 20 10` | 收入、两种价格，适用可分商品与 √(xy)。可加第四个小数 α，计算 x^α · y^(1−α) 的最优束 |
| `/查 替代效应` | 查找公开讲义，按返回编号提问，如「S02 先固定了什么？」 |
| `/来源` | 显示当前选中讲义的仓库相对路径，供查阅原文 |
| `/清空` | 清空上下文和选中章节，换题前建议使用 |
| `/模型` | 查看底座和微调权重摘要 |
| `/退出` | 结束本次会话，释放模型 |

模型使用最近几轮对话，输入预算 4096 token，单次最多生成 768 token。按编号或完整标题选取一个讲义片段，追问时沿用当前片段。讲义选取不保证回答正确。未选中时可按通用知识回答。微调没有在所有测试中优于原底座，计算和课程要求请自行复核。程序不写入对话历史，终端窗口仍可能保留滚动记录。

## 网络、校验与清理

- 下载后可在终端输入 `shasum -a 256 `，拖入 ZIP 后回车，和同一发布页的 SHA256SUMS.txt 对比。解压后启动器还会检查包内文件、适配器和底座。只使用本项目发布的原包。
- 下载中断时重新打开启动器。模型下载可续传。若学校网络无法访问 GitHub、PyPI 或 Hugging Face，请换到可访问这些站点的网络。不要使用来源不明的替代权重。
- 若报底座校验失败，请退出程序，在 Finder 按 ⇧⌘G，前往 `~/Library/Application Support/CourseMind/R29/`，将报错的底座目录移出后重试。4B 对应 `model`，8B 对应 `model-8b`。两者不能混用。如果误改压缩包内文件，请重新解压。
- 重装环境时先退出两个版本，把上面目录的 `env` 和 `ready` 移出后重新启动。完整卸载时移除两个版本的解压目录和专用的 `R29` 文件夹即可。
- 需要分步诊断时，在解压目录打开终端，执行 `/bin/bash CourseMind.command --install-only` 检查运行环境和底座，再用 `/bin/bash CourseMind.command --ask "D03 什么是预算约束？"` 做一次离线问答。

## 文件与许可

- 这是学生版推理程序和经校验的 R29 LoRA 适配器。用自编教学对话微调，随附的 lessons.json 和 guide.txt 是从[公开版](https://github.com/LandricFu/hzauSong-intermediate-microeconomics)讲义及学习规则提取的文字节选，省略图解和答案。不含课堂录音、原始课件、私有检索库、训练集、模型底座或教师身份模拟。选课、考试和评分请以课程通知为准。
- [4B](https://huggingface.co/mlx-community/Qwen3-4B-Instruct-2507-4bit) 使用 Qwen3-4B-Instruct-2507，S2 微调，强度 0.50。[8B](https://huggingface.co/mlx-community/Qwen3-8B-4bit) 使用 Qwen3-8B，S1 微调，强度 0.20。对应版本、底座文件清单和适配器摘要见 base.json。适配器与原底座分离，底座权重保持不变。
- 本项目原创代码与本项目有权授权的新增 LoRA 权重按随附 LICENSE 中的非商业条款使用，学习资料按 LICENSE-CONTENT.md 中的 CC BY-NC 4.0 使用。商用请事先通过[仓库 README](https://github.com/LandricFu/hzauSong-intermediate-microeconomics#readme)联系 LandricFu 取得书面授权。第三方权利不变，Qwen 底座适用 Apache-2.0（附 APACHE-2.0.txt），其他工具沿用各自许可。

## v1.1.0 下载与实测范围

[下载 4B 安装包](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.1.0/CourseMind-4B-Mac-v1.1.0.zip) · [下载 8B 安装包](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.1.0/CourseMind-8B-Mac-v1.1.0.zip) · [SHA256SUMS.txt](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.1.0/SHA256SUMS.txt)

两个版本在同一台 Apple 芯片 Mac（32 GB，macOS 27.4）上依次测试，共用新装的 Python 3.11.15、MLX 0.33.0、MLX-LM 0.32.2。两份底座均从指定地址完整下载、续传并核验。测试包括适配器的 48 个张量逐一比对、讲义检索、独立预算验算、模型生成解释、清空对话和断网冷启动问答。实测使用终端启动解压后的脚本，未覆盖各系统的图形界面安全提示。网络超时和内存压力曾导致任务中断，恢复后分开运行通过。

未实测其他 macOS 版本或较小内存机型。Linux、Intel Mac 及 Windows ARM64 用户请使用在线或离线 HTML 实验室及讲义检索工具。

### ZIP 文件的 SHA-256

```text
3aad06dfe5eaf49485adfdac1798d034f0295cfaf03ad2fc04b00605e11a0b89  CourseMind-4B-Mac-v1.1.0.zip
dfa53c6ead8e6d615b35b51525f15384a93d7968a09812d052ade41a4fdb8765  CourseMind-8B-Mac-v1.1.0.zip
```
