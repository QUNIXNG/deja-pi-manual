# deja-pi-manual

Pi 扩展：只提供手动 `/deja` 搜索命令的历史检索入口，**不做任何自动召回**。

历史索引、存储与检索能力来自上游 [vshulcz/deja-vu](https://github.com/vshulcz/deja-vu)。本仓库不是它的替代品，也不是独立实现——只是把「搜过去的会话」这件事，接到 Pi 的一个手动命令上。

## 为什么另做一个

上游的自动接入会在每轮请求前检索历史并注入提示词。这在长时间连续工作时很有用，但代价是：

- 每轮都付一次检索 + 注入的 token；
- 注入内容与当前任务无关时，会稀释真正重要的上下文；
- 什么时候该查历史，往往只有人知道——「上次那个 400 报错是怎么解的」是人的记忆先触发。

所以这里把触发权完全交回给人：不注册钩子、不注入提示词、不改工具结果。想查就 `/deja`，不想查就一次都不花。

## 与上游默认接入的区别

| | 本扩展 | 上游默认接入 |
|---|---|---|
| 注册内容 | 只有 `/deja <关键词>` 命令 | 命令 + 自动召回钩子 |
| 每轮 token 开销 | 0 | 每轮检索 + 注入 |
| 检索时机 | 用户显式调用 | 每轮请求前 |
| 检索命令 | `deja search --no-embed -- <query>` | 视配置 |

## 先装上游

本扩展只是外壳，`deja` 可执行文件必须来自上游：

https://github.com/vshulcz/deja-vu

按上游说明安装并建立索引（首次索引会读取已有会话历史）。

## 安装本扩展

```bash
pi install git:github.com/QUNIXNG/deja-pi-manual
```

或者手工把 `deja.ts` 放进 `~/.pi/agent/extensions/` 后 `/reload`。

## 用法

```text
/deja GROUP_DISABLED
/deja pi-lens 升级
/deja astra tmp_path
/deja status
/deja -- status
```

`/deja status` 只显示 CLI 版本和实际路径，不搜索历史。要搜索单词 `status`，用 `/deja -- status`。搜索在后台异步执行。

参数就是自然语言关键词，可以是文件名、命令、报错片段、或对某次操作的描述。输出直接显示在通知里；没匹配到会明确说「历史中没有匹配」。

## 可执行文件查找顺序

1. `DEJA_BIN` 环境变量；
2. `PATH` 里的 `deja`（Windows 为 `deja.exe`）；
3. `~/.local/bin/deja`；
4. `@vshulcz/deja-vu-<平台>-<架构>` 包内的可执行文件。先从扩展所在目录解析，再从 Pi 的 npm 目录解析（默认 `~/.pi/agent/npm`，可用 `PI_CODING_AGENT_DIR` 指定其父目录）。

都找不到时命令会报错，不会静默失败。

## 环境要求

- Pi / PiDeck 扩展运行环境。
- 已安装并索引过的上游 `deja-vu`。
- 单次检索超时 120 s、输出上限 4 MB。

## 版本

当前 `v0.1.2`。见 [Releases](https://github.com/QUNIXNG/deja-pi-manual/releases)。

## 许可

本仓库未声明许可证；`deja-vu` 的授权以上游仓库为准。
