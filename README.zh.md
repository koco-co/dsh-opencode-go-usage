# dsh-opencode-go-usage

[English](README.md) | 中文

[![npm](https://img.shields.io/npm/v/%40koco-co%2Fdsh-ocgo-usage)](https://www.npmjs.com/package/@koco-co/dsh-ocgo-usage)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（dsh）bundle，在 Web 界面的
输入框工具行（与内置模型选择器同排）显示 [OpenCode Go](https://opencode.ai/docs/go/) 订阅用量。

它是 [pi-ocgo-usage](https://github.com/v587d/pi-ocgo-usage) 的 Web 对应物：给出三个用量窗口
（5 小时滚动 / 每周 / 每月）的百分比与重置倒计时，并按阈值配色，让窗口耗尽、请求被限流之前就能
发现。

```
OpenCode Go: 5h 7% · wk 2% · mo 1% · upd 20:15
```

## 截图

![输入框工具行中的 OpenCode Go chip，以及上方展开的用量弹层](docs/screenshot.png)

## 特性

- **三个窗口** —— 5 小时滚动 / 每周 / 每月的百分比与重置倒计时。
- **分窗口阈值** —— 每个窗口有独立的警告/危险阈值，超过后依次变橙、变红；已限流始终为红色。
  滚动窗口恢复最快、最早警告，每月窗口恢复最慢、最晚警告。
- **数据新鲜度** —— `upd HH:MM` 显示最近一次成功抓取时间。
- **轻量轮询** —— chip 每 10 秒轮询一次（切回标签页立即刷新）；host 端缓存 300 秒（可配置），
  失败后退避 60 秒，不会频繁请求 opencode.ai。
- **按提供商显示** —— 仅当会话当前模型使用 `opencode-go` 提供商时显示。可见性跟随输入框的模型
  目录（已订阅变更：切换模型立即隐藏或恢复；新会话在首条消息之前也会显示，因为此时使用共享模型
  目录的默认值）。
- **自动读取已有 Key** —— 通过 DSH 的 credentials 服务解析 DSH 为 `opencode-go` 提供商保存的
  `OPENCODE_GO_API_KEY`，无需 cookie、workspace id 或额外配置。
- **可选手动覆盖** —— chip 的 **Set** 面板可填写另一个 API Key；保存前会先用一次真实请求验证，
  被拒绝的 Key 不会写盘。手动 Key 优先于自动读取的 Key。
- **错误状态清晰** —— 未找到 Key 显示 `<err:noconfig>`，Key 无效显示 `<err:unauthorized>`，
  HTTP 失败显示 `<err:httpXXX>`；出错时点击 chip 直接打开 Set 面板。
- **Key 不进入浏览器** —— 页面只访问同源 `/api/ocgo-usage` 端点；自动 Key 始终留在 host 侧，
  Set 面板只显示 `••••` 加末尾 4 位。

## 环境要求

- DeepSeek Harness `^0.4.0-rc.1`，使用 web profile（请使用 `1.1.0` 或更新版本；`1.0.1` 仅支持 DSH `0.2.x`）。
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

点击 chip 展开详情面板：每个窗口显示完整名称、百分比与重置倒计时；底部提供 **Set**、
**Refresh** 和最近更新时间。

- 仅当会话当前模型使用 `opencode-go` 时渲染 chip；切换模型后立即隐藏或恢复。
- Key 缺失或被拒绝时 chip 显示错误状态，点击即可打开 Set 面板。
- 如需停用插件，在 profile 的 `cordis.patch.yml` 中给插件行设置 `enabled: false`（高级用法）。

## 配置

### 自动读取（默认，无需配置）

每次查询时，host 通过 DSH 的 `credentials` 服务解析 `OPENCODE_GO_API_KEY` —— 也就是你在 DSH
里为 `opencode-go` 提供商配置的那个 Key。只要该提供商已配置，chip 就会显示真实用量。

### 手动覆盖（可选）

点击 chip → **Set** → 输入另一个 API Key → **Save**（或点击外部 / 按 Esc）。host 会先发起一次
真实用量请求验证：

- 验证通过才写入 `$DSH_HOME/ocgo-usage.json`，立即生效；
- 401/403 等失败会在面板内显示错误，**不会**覆盖现有配置。

**Clear manual key** 会删除手动覆盖，恢复自动读取 DSH 中的 Key。

### 配置文件

`$DSH_HOME/ocgo-usage.json`（默认 `~/.dsh/ocgo-usage.json`），仅保存手动覆盖：

```jsonc
{
  "apiKey": "oc_sk_...",
}
```

文件以 `0600` 权限写入。

**优先级：** 手动覆盖（配置文件） > DSH `OPENCODE_GO_API_KEY` 凭据 > 无（chip 显示 `noconfig`）。

### 可选环境变量

| 变量                     | 默认值                | 说明                        |
| ------------------------ | --------------------- | --------------------------- |
| `OPENCODE_GO_BASE_URL`   | `https://opencode.ai` | API 基础地址                |
| `OPENCODE_GO_CACHE_TTL`  | `300`                 | host 缓存秒数，范围 60–3600 |
| `OPENCODE_GO_TIMEOUT_MS` | `10000`               | HTTP 超时毫秒数             |

## 工作原理

- **Host 半**（`src/index.ts`、`src/service.ts`、`src/credentials.ts`、`src/api.ts`、
  `src/routes.ts`）解析 DSH 凭据或手动 Key，携带 `Authorization: Bearer` 请求
  `GET https://opencode.ai/zen/go/v1/usage`，把 `usage.rolling / weekly / monthly` 的
  `{ percent, resetsAt, status }` 归一化为 `{ percent, resetInSec, status }` 并缓存；通过同源
  JSON 端点 `/api/ocgo-usage`、`/api/ocgo-usage/refresh`、`/api/ocgo-usage/config` 提供给浏览器。
- **浏览器半**（`src/client/`）向 `conversation.input.right` slot 注册 chip，每 10 秒轮询 host
  端点，按严重级别着色渲染三个窗口；可见性来自已订阅的输入框模型目录（包含目录默认值）。

浏览器永远看不到完整 Key；抓取与归一化全部在 host 侧完成。

## 安全

- API Key 由 DSH 的 credentials 服务保存；插件通过 `ctx.credentials.resolve()` 按次读取，不写
  日志、不放进错误信息。
- 手动覆盖写入 `$DSH_HOME/ocgo-usage.json`（`chmod 600`），浏览器只看到掩码后的末尾 4 位。
- 保存手动 Key 前会真实请求一次用量接口验证，避免把拼写错误持久化。
- 配置写入端点要求 `application/json`，从而对跨源页面强制 CORS 预检。

## 开发

```sh
pnpm install
pnpm typecheck   # tsc -b --pretty false
pnpm lint        # oxlint src
pnpm format      # prettier --write .
pnpm test        # vitest run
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

- DeepSeek Harness `^0.4.0-rc.1`。
- 从源码构建需要 Node.js `^24.22.3 || >=26.13.1`。

## License

MIT —— 见 [LICENSE](./LICENSE)。

## Changelog

见 [CHANGELOG.md](./CHANGELOG.md)。
