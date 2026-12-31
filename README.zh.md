# dsh-opencode-go-usage

[English](README.md) | 中文

[![npm](https://img.shields.io/npm/v/%40koco-co%2Fdsh-ocgo-usage)](https://www.npmjs.com/package/@koco-co/dsh-ocgo-usage)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（dsh）bundle，在 Web 界面的
输入框工具行（与内置模型选择器同排）显示 [OpenCode Go](https://opencode.ai/docs/go/) 订阅用量。

它是 [pi-ocgo-usage](https://github.com/v587d/pi-ocgo-usage) 的 Web 对应物：给出三个用量窗口
（5 小时滚动 / 每周 / 每月）的百分比与重置倒计时，并按与上下文占用相同的色带配色，让窗口耗尽、请求被限流之前就能
发现。

```
GO 5h 7% · wk 2% · mo 1% ⌄
```

## 截图

已用额度（默认）：

![用量弹层显示已用额度，下方是输入框中的 OpenCode Go 用量 chip](docs/screenshot.png)

剩余额度：

![用量弹层显示剩余额度，下方是输入框中的 OpenCode Go 用量 chip](docs/screenshot-remaining.png)

## 特性

- **三个窗口一眼可见** —— 5 小时滚动 / 每周 / 每月的百分比直接显示在 chip 中，以 `·` 分隔。
- **原生风格用量弹层** —— 点击 chip 在输入框上方展开独立卡片：宽度随内容（240–420 px）、12 px 圆角、宿主半透明
  表面、浮层阴影，空间不足时自动从上方翻到下方。每行左侧是完整周期名称，右侧是百分比与重置
  倒计时，下方还有一条 3 px 的已用比例进度条，颜色取自该窗口在色带上的位置。没有设置
  按钮、输入框或 Key 编辑器。
- **跟随主题** —— chip、弹层与 GO 标志都使用 DSH 语义 Token，自动适配浅色与深色主题。
- **已用 / 剩余切换** —— 底部图标按钮可在“已用额度”（默认）与“剩余额度”之间切换，chip 数字、
  弹层百分比与进度条长度同步变化；颜色始终按已用百分比取色。选择按浏览器记忆。
- **底部状态** —— 刷新图标按钮可立即重新查询，旁边显示最近一次成功更新的时间 `更新于 HH:MM`。
- **统一用量色带** —— 复用 dsh-claude-style 上下文占用的默认绿橙红色带：40% 以下为绿，
  40–62% 绿渐变到橙，62–80% 橙渐变到红，80% 以上为红（OKLCH 插值）；深浅主题各一套低饱和色值，
  文字色自动保证对比度。三个窗口使用同一规则，已限流始终为红色。
- **保留旧数据** —— 刷新失败时继续显示上一次成功的百分比，并短暂提示 `刷新失败`。
- **轻量轮询** —— chip 可见时每 10 秒轮询一次（切回标签页立即刷新）；host 端缓存 300 秒
  （可配置），失败后退避 60 秒，不会频繁请求 opencode.ai。
- **按提供商显示** —— 仅当会话当前模型使用 `opencode-go` 提供商时显示。可见性跟随输入框的模型
  目录，切换模型立即隐藏或恢复；新会话在首条消息之前也会显示。
- **只使用 DSH 中的 Key** —— 通过 DSH 的 credentials 服务解析 DSH 为 `opencode-go` 提供商保存的
  `OPENCODE_GO_API_KEY`。插件没有手动 Key 覆盖，不写入凭据，也不需要 cookie 或 workspace id。
- **清晰的 Key 状态** —— Key 缺失或被拒绝时 chip 显示 `API Key 未设置`，点击直接打开
  **设置 → 模型**；临时失败且无数据时显示 `查询失败`，点击重试。

## 环境要求

- DeepSeek Harness `^0.4.0-rc.2`，使用 web profile（请使用 `1.2.0` 或更新版本；`1.1.0` 对应
  DSH `0.4.0-rc.1`，`1.0.1` 仅支持 DSH `0.2.x`）。
- 已在 DSH 中配置 `opencode-go` 模型提供商与 API Key（设置 → 模型 → `opencode-go`）。
- 通过 CLI 安装时需要 `PATH` 上有 pnpm（`dsh plugin` 会转发给 pnpm）。

## 安装

这是一个标准的 dsh **bundle**：`package.json` 声明了 `dsh.bundle`，安装时会加入 profile，并由
patch 插入插件行。仓库内置预构建的 `lib/`，安装无需构建步骤或构建权限。

### 从 npm 安装（推荐）

```sh
dsh plugin --profile web add @koco-co/dsh-ocgo-usage
```

桌面应用（Electron）的 `desktop` profile 由应用直接管理，CLI 会拒绝写入；请在应用内
**设置 → 插件** 中通过插件管理器安装同一个包名。

### 从 GitHub 安装

```sh
dsh plugin --profile web add github:koco-co/dsh-opencode-go-usage
```

应用内插件管理器同样接受 GitHub 地址（建议固定到具体 commit）。

### 本地开发安装

```sh
git clone https://github.com/koco-co/dsh-opencode-go-usage.git
cd dsh-opencode-go-usage
pnpm install
pnpm build
dsh plugin --profile web add link:$(pwd)
```

若 `dsh web` 已在运行，重启后刷新页面。chip 出现在输入框工具行、模型选择器旁。

## 使用

- 仅当会话当前模型使用 `opencode-go` 时渲染 chip；切换模型后立即隐藏或恢复。
- 点击 chip 展开独立用量弹层：每行显示完整窗口名称、百分比、剩余重置时间与已用比例进度条。
  再次点击 chip、点击外部或按 Esc 关闭。
- 点击弹层底部左侧的图标按钮，在“已用额度”（默认）与“剩余额度”之间切换；chip 数字、
  弹层百分比与进度条长度同步变化，颜色始终按已用百分比取色，选择会保存在当前浏览器。
- 点击弹层底部的刷新按钮立即重新查询；`更新于 HH:MM` 是最近一次成功拉取的时间。刷新失败时
  继续显示旧数据，并短暂提示 `刷新失败`。
- Key 缺失或被拒绝时 chip 显示 `API Key 未设置`，点击打开 **设置 → 模型**。
- 如需停用插件，在 profile 的 `cordis.patch.yml` 中给插件行设置 `enabled: false`（高级用法）。

## 配置

### API Key

插件本身不需要配置 Key。每次查询时，host 通过 DSH 的 `credentials` 服务解析
`OPENCODE_GO_API_KEY` —— 也就是你在 DSH 里为 `opencode-go` 提供商配置的那个 Key。Key 缺失或
被拒绝时，chip 会引导你前往 设置 → 模型。

早期版本提供的手动覆盖保存在 `$DSH_HOME/ocgo-usage.json`。现在该覆盖不再被读取；插件也不再
写入凭据，或暴露 `/api/ocgo-usage/config` 端点。旧文件中若仍留有 `apiKey`，它会被忽略，可以
直接删除。

### 可选调优

同一个 `$DSH_HOME/ocgo-usage.json` 可保存非敏感的调优值：

```jsonc
{
  "baseUrl": "https://opencode.ai",
  "cacheTTL": 300,
  "timeoutMs": 10000,
}
```

也可以用环境变量覆盖：

| 变量                     | 默认值                | 说明                        |
| ------------------------ | --------------------- | --------------------------- |
| `OPENCODE_GO_BASE_URL`   | `https://opencode.ai` | API 基础地址                |
| `OPENCODE_GO_CACHE_TTL`  | `300`                 | host 缓存秒数，范围 60–3600 |
| `OPENCODE_GO_TIMEOUT_MS` | `10000`               | HTTP 超时毫秒数，最小 1000  |

## 工作原理

- **Host 半**（`src/index.ts`、`src/service.ts`、`src/credentials.ts`、`src/api.ts`、
  `src/routes.ts`）解析 DSH 中 `opencode-go` 的凭据，携带 `Authorization: Bearer` 请求
  `GET https://opencode.ai/zen/go/v1/usage`，把 `usage.rolling / weekly / monthly` 的
  `{ percent, resetsAt, status }` 归一化为 `{ percent, resetInSec, status }` 并缓存；通过同源
  JSON 端点 `/api/ocgo-usage`、`/api/ocgo-usage/refresh` 提供给浏览器。
- **浏览器半**（`src/client/`）向 `conversation.input.right` slot 注册 chip，每 10 秒轮询 host
  端点，按统一用量色带着色渲染三个窗口；可见性来自已订阅的输入框模型目录（包含目录默认值）。用量
  弹层通过 document portal 渲染，避免被输入框的 overflow 裁剪，并根据 chip 的实时位置定位。

浏览器永远看不到完整 Key；抓取与归一化全部在 host 侧完成。

## 安全

- API Key 只由 DSH 的 credentials 服务保存；插件通过 `ctx.credentials.resolve()` 按次读取，不写
  日志、不放进错误信息。
- 插件不保存 Key，也不提供写入 Key 的端点；旧配置里的 `apiKey` 会被忽略。
- 用量数据只通过同源 host 端点进入浏览器。

## 开发

```sh
pnpm install
pnpm typecheck   # tsc -b --pretty false
pnpm lint        # oxlint src
pnpm format      # prettier --write .
pnpm format:check
pnpm test        # vitest run
pnpm test:coverage
pnpm build       # tsc -b && tsdown → lib/
pnpm check       # typecheck + lint + test + build
pnpm pack:check  # 检查打包后的文件清单
```

客户端构建预设（`shared/tsdown.client.ts`）改编自
[dsh-balance-meter](https://github.com/Ghost011118/dsh-balance-meter)（BSD-3-Clause），后者是官方
DSH `packages/client/tsdown.client.ts` 的副本，用于产出 web shell 所需的
`window.__ModuleLoader__.load({ id, factory })` 闭包工厂产物。详见
[THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

## 兼容性

- DeepSeek Harness `^0.4.0-rc.2`。
- 从源码构建需要 Node.js `^24.22.3 || >=26.13.1`。

## License

MIT —— 见 [LICENSE](./LICENSE)。

## Changelog

见 [CHANGELOG.md](./CHANGELOG.md)。
