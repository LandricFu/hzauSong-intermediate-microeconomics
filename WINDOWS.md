# CourseMind 中级微观经济学 · Windows x64

**[Windows 4B](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/CourseMind-4B-Windows-x64-v1.2.0.zip) · [Windows 8B](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/CourseMind-8B-Windows-x64-v1.2.0.zip)** · [发布页](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/tag/v1.2.0) · [SHA-256 校验值](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/download/v1.2.0/SHA256SUMS-Windows.txt)

## 安装

1. 使用 Intel 或 AMD 的 64 位 Windows 电脑。推荐 Windows 11 x64、16 GB 内存，安装 4B 建议保留 7 GB 磁盘空间，8B 建议保留 10 GB。无需独立显卡、管理员权限、预装 Python 或 API 密钥。不支持 32 位及原生 ARM64。
2. 从 [GitHub 发布页](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/releases/tag/v1.2.0) 找到带 **Windows-x64** 的 ZIP，建议先试 4B。下载并「全部解压」到本地短路径。不要在压缩包预览中启动，不要单独移动其中的文件。建议避开带英文逗号的路径。
3. 双击 **CourseMind.cmd**。第一次安装会联网，从 Python 官网下载独立的 Python 3.12.10，从 GitHub 下载固定版本的 llama.cpp CPU 运行库，再从 Hugging Face 获取对应的 Qwen3 Q4_K_M 底座。文件会在本机校验。学校网络需要能访问这些站点。
4. 看到 **LoRA 48/48 · scale=1 · CPU** 和「你 ›」后输入问题，按回车。首次回答可能需要几分钟。安装完成后可直接断网双击同一启动器。要强制禁止安装器补下载，请在解压目录的命令提示符运行 `CourseMind.cmd --offline`。

## 试一题

先问「D03 为什么内点最优要求每元边际效用相等？」，再问「如果不等呢？」。程序会按实验编号或完整标题选取一节公开讲义，后续沿用该节。模型回答有可能出错，请对照[公开讲义](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/tree/main/notes)或[微观实验室](https://landricfu.github.io/hzauSong-intermediate-microeconomics/)。

| 输入 | 功能 |
| --- | --- |
| `/查 替代效应` | 检索公开讲义，使用结果中的编号提问 |
| `/来源` | 查看选中讲义的相对路径 |
| `/预算 100 20 10` | 计算 √(xy) 下的最优消费束，应为 (2.5, 5)。前三个数为收入和两种单价，可追加 0 到 1 之间的 α 对应 x^α·y^(1−α) |
| `/模型` | 查看模型与适配器摘要 |
| `/清空` | 清除上下文，切换话题 |
| `/退出` | 结束会话，释放模型 |

标有「程序验算」的结果来自独立的数学函数，适用两种可分商品、正价格和上述效用形式，请核对输入条件。标有「助教」的答复来自模型。上下文上限为 4096 token，每次最多生成 384 token。

### 怎样核对回答

例如 D03 的内点最优问题，追问时模型可能把“每元边际效用”简写成“边际效用”。价格不同时，两者含义不同。请检查回答是否比较了 **MUₓ / pₓ 与 MUᵧ / pᵧ**。复习时可打开 [D03 讲义](notes/03-demand.md#d03) 核对条件、推导和算例。

## 常见问题

- **网络中断**。重新打开启动器。底座保留下载断点。如果服务器拒绝续传，退出后将安装目录内对应的 .part 移出再试。校验失败时按提示移出损坏的文件。不要跳过校验或使用陌生来源的程序。
- **安全提示**。这是未签名的教学脚本。可在 PowerShell 中使用 `Get-FileHash .\文件名.zip -Algorithm SHA256`，与发布页的 SHA256SUMS-Windows.txt 比对。不要关闭 Defender 或绕过学校的设备管理。如设备不允许运行脚本，使用网页实验室。
- **缺 DLL**。检查 Windows 更新。如缺少 MSVCP140 或 VCRUNTIME140，请从微软官方安装 [Visual C++ x64 运行库](https://aka.ms/vs/17/release/vc_redist.x64.exe)。如提示占用，先退出另一个版本。内存不足时关闭其他大型应用，优先用 4B。
- **重装或卸载**。在文件资源管理器地址栏输入 `%LOCALAPPDATA%\CourseMind\Win-R29`。两个版本共用此目录。关闭程序后移走该目录可以重装。彻底卸载时同时移除解压目录。不影响系统 Python。
- **隐私**。模型进程仅监听本机 127.0.0.1 的随机端口，使用临时密钥。回答在本机生成，程序不保存聊天历史。终端可能保留显示内容，请勿输入个人身份资料。退出后引擎随程序结束。

## 模型与许可

该包将 CourseMind R29 的 48 个微调张量转为 GGUF，保留原来的低秩更新强度。4B 下载 [Qwen3-4B-Instruct-2507 的 Unsloth 量化版](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF)（约 2.50 GB），8B 下载 [Qwen3-8B 官方量化版](https://huggingface.co/Qwen/Qwen3-8B-GGUF)（约 5.03 GB）。运行环境另需下载约 39 MB。Windows 使用的量化方式、推理引擎和提示词与 Mac 版有差异，回答可能不同。具体底座地址、版本和校验值见 manifest.json。不含底座原始权重、课件、录音、训练集、私人索引或教师身份模拟。

本项目有权许可的新增适配器与原创程序适用 LICENSE 中的非商业条款，讲义与教学内容节选见 LICENSE-CONTENT.md。商用请事先通过[仓库 README](https://github.com/LandricFu/hzauSong-intermediate-microeconomics#readme)联系 LandricFu 取得书面授权。上游依赖另行下载，保留各自许可，包括 Qwen 的 Apache-2.0、[llama.cpp](https://github.com/ggml-org/llama.cpp) 的 MIT 和 [Python](https://docs.python.org/3/license.html) 许可。

## 验证范围

[查看 GitHub Actions 测试记录](https://github.com/LandricFu/hzauSong-intermediate-microeconomics/actions/runs/51771209042)。4B 和 8B 分别在全新的 Windows Server 2025 x64 环境中，从以上 ZIP 在含中文和空格的路径安装。测试覆盖底座完整下载和校验、微调加载、中文追问、讲义检索、预算验算及离线模式重启。离线测试启用了 `--offline` 并将外网代理指向无效地址，未物理断网。未覆盖 Windows 10/11 桌面的双击操作、安全提示和所有硬件组合。

```text
ecd43a270a8cf45310135589c9f3ad28d51fb6648438a3bdc6c48895222a20a1  CourseMind-4B-Windows-x64-v1.2.0.zip
a10521560b857accd843e5e1080f547652e43d9b19ae394c4442c5a1e3f5af66  CourseMind-8B-Windows-x64-v1.2.0.zip
```
