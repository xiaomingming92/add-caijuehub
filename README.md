# @add-coder/caijuehub

语言中立的 caijuehub 转译 v3 工具：**数据真源（TOML）→ 中间数据树 → 语言方言 → 带「机器转译区 + 手写区」的产物**。

边界：`add-coder`（开源）管研发过程；本工具管**运行时**策略生成；业务真源在各消费项目自己的 `src/caijuehub/`。

## 即时反馈（两个层次）

**A. 技术可能性（一口尝到）**
```bash
npm run demo
```
一条命令直接看到：**DSL 真源 → 即时产物（Dart + Unity C#）→ 幂等校验**，证明这套转译是通的（真源见 `examples/case/`）。

**B. 行业应用（完整闭环）** —— `examples/vscode-dsl/`
在编辑器里写场景 DSL：**语法高亮 / hover / `res://` 跳转 / 一键生成** Dart·Unity C#。这是完整的行业应用即时反馈：策划/美术/程序用各自的 DSL 表达 → 编辑器即时看到结构 → 一键出产物；可打包 `.vsix`，读者即装即见。

## 文档索引

| 文档 | 面向 | 内容 |
|---|---|---|
| [GUIDE.md](./GUIDE.md) | 消费方 | 接入/链接、`caijue.toml`、三种产线、适配器、命令、排错 |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | 维护者 | 架构、目录、加方言/加产线、测试与确定性 |
| [AGENTS.md](./AGENTS.md) | AI / 协作者 | 仓库不变量与施工约定 |
| [docs/adapter-contract.md](./docs/adapter-contract.md) | 消费方 | 适配器契约 + few-shot |
| [examples/adapters/example-adapter.ts](./examples/adapters/example-adapter.ts) | 消费方 | 可运行适配器示例 |
| [examples/case/](./examples/case/) | 消费方 | 参考实现：场景 DSL → Dart / Unity C#，含六件套规格与扩展点（SPEC.md） |
| [examples/vscode-dsl/](./examples/vscode-dsl/) | 消费方 | 示例：VS Code DSL 语法高亮 + 一键生成 |
| [test/golden/adapters/](./test/golden/adapters/) | 维护者 | golden 输入/期望产物 |
| [docs/roadmap.md](./docs/roadmap.md) | 规划 | 生产要素联动 / 需求直驱工具蓝图（含游戏渲染扩展，未实现） |
| [docs/TERMINOLOGY.md](./docs/TERMINOLOGY.md) | 所有人 | 自造术语→中文/代码拼音清单与反查规则 |

## 快速开始

```bash
add-caijuehub generate --config <caijue.toml> --root <项目根> [--adapters <适配器模块.ts>]
add-caijuehub check    --config <caijue.toml> --root <项目根> [--adapters <适配器模块.ts>]
```

三种产线：`data`（纯数据、递归嵌套、零代码）、`dart-const`（声明式抽字段成嵌套常量、零代码）、`custom`（业务生成器，需适配器）。方言：`dart` / `json` / `csharp`（Unity）/ `ts`；类型与校验统一由 `zod` 在 `src/core/types.ts` 定义。详见 [GUIDE.md](./GUIDE.md)。

## 兑现（哲学 → 实现）

> 本质是 ADD 的「**生产要素联动、需求直接驱动工具**」：需求/决策经 DSL 契约固化为可执行规格，工具执行产出，`check`/golden/映射负责检查与反馈。角色只是不同要素的提供者。
>
> 对照文档：
> [1. MCP+Figma+DSL 前端工程体系变革核心洞察深度研究报告.v4.md](https://github.com/xiaomingming92/codein2027/blob/main/docs/%E5%93%B2%E5%AD%A6%E7%90%86%E8%AE%BA/1.%20MCP%2BFigma%2BDSL%E5%89%8D%E7%AB%AF%E5%B7%A5%E7%A8%8B%E4%BD%93%E7%B3%BB%E5%8F%98%E9%9D%A9%E6%A0%B8%E5%BF%83%E6%B4%9E%E5%AF%9F%E6%B7%B1%E5%BA%A6%E7%A0%94%E7%A9%B6%E6%8A%A5%E5%91%8A.v4.md)
> ·
> [2. DSL是什么，为什么DSL必然要求可审计的软件系统设计.md](https://github.com/xiaomingming92/codein2027/blob/main/docs/%E5%93%B2%E5%AD%A6%E7%90%86%E8%AE%BA/2.%20DSL%E6%98%AF%E4%BB%80%E4%B9%88%EF%BC%8C%E4%B8%BA%E4%BB%80%E4%B9%88DSL%E5%BF%85%E7%84%B6%E8%A6%81%E6%B1%82%E5%8F%AF%E5%AE%A1%E8%AE%A1%E7%9A%84%E8%BD%AF%E4%BB%B6%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1.md)

### A. 「结构化 DSL → 自动生成」新流程（文档1 §二.2 / §三 / §六.3）

| 命题 | 本仓兑现 | 证据 |
|---|---|---|
| 新流程 = 结构化 DSL → 机器 → 代码生成，替代人工流水线 | 数据真源（TOML/DSL）→ 中间数据树 → 方言渲染 → 代码产物；`generate` 自动出码 | `src/core/engine.ts`、`src/renderers/*` |
| 设计 DSL 是下一代核心、「可执行需求文档」 | `source="dsl"` + `grammar="*.pegjs"`：**核心内置 peggy 直接编译 DSL** 并直译；含六件套参考实现与行业应用即时反馈 | `src/parsers/grammar.ts`、`examples/case/`（六件套 SPEC）、`examples/vscode-dsl/`（行业应用）、`test/case-scene.test.ts` |
| Design Token / 组件语义 → 代码生成 | 语言中立的中间数据树 + 可插拔方言（`dart`/`json`/`csharp`/`ts`）；结构（Token/语义）与输出解耦；资源引用/时间线为一等语义节点 | `src/renderers/*`、`src/core/toml-to-literal.ts` |
| 结构与视觉解耦 | 方言只负责语法；业务只提供数据/生成器，不关心渲染 | `src/renderers/registry.ts` |
| 工程认知：UI 是结构语言、需求是可执行规格 | 真源即规格，直接生成可编译 Dart，而非描述文档 | `GUIDE.md`、消费方 `src/caijuehub/*.toml` |

### B. 「DSL 必须可审计」（文档2 §2 / §3 / §4）

| 命题 | 本仓兑现 | 证据 |
|---|---|---|
| 裁决层集中管理，避免散落 | `caijue.toml` 单一索引 + **治理锚定必填**（每条 doc/section/key_point） | `src/core/reader.ts`（governance 校验） |
| 版本化与历史追溯 | 真源入库（git）+ `generated-mapping.json` 记录 source/generator/artifact/hash | `src/core/engine.ts` |
| 日志与监控 | `generate` 稳定 stdout + 变更审计；`check` 不一致非零退出（CI 门禁） | `src/cli.ts`、`src/core/engine.ts` |
| 单元测试支持 | Node 内置测试 **18 项**（含 golden 逐字节） | `test/*.test.ts`、`test/golden/` |
| 单一真源防漂移 | 机器转译区 + 手写区（USER CODE 保留）；`check` 检测手改/漏生成 | `src/core/engine.ts`（区段合并）、`--check` |
| 组件只消费「已裁决结果」（6步法/能力对象思想） | 生成的是**已裁决的策略常量**（能力对象），Flutter 侧仅消费、不做业务判断 | 消费方 `AppDisplayPolicy.fromGenerated` / `AppTopBar` |

### C. 反例与护栏（可验证）

- 未知字段 / 治理锚定缺失：`src/core/reader.ts`（`test/core.test.ts` 覆盖）。
- 手改 GENERATED 区 / 漏生成：`check` 报「产物不一致」，幂等/篡改用例：`test/engine.test.ts`。
- 未注册生成器 / 未知解析器 / DSL 解析失败：`src/core/engine.ts`（`test/adapters.test.ts`、`test/parsers.test.ts`）。

### D. 即时反馈（宣讲）

| 层次 | 兑现 | 证据 |
|---|---|---|
| 技术可能性 | `npm run demo`：一条命令展示 DSL → 产物（Dart/Unity C#）→ 幂等校验 | `scripts/demo.mjs`、`test/demo.test.ts` |
| 行业应用（完整闭环） | `examples/vscode-dsl`：角色用 DSL 表达 → 编辑器高亮/hover/`res://` 跳转 → 一键生成；可打包 `.vsix`，读者即装即见 | `examples/vscode-dsl/`、`test/vscode-example.test.ts` |

### E. 边界（未兑现，如实）

| 未兑现 | 现状 |
|---|---|
| Figma / 设计 Token 摄取 | 本仓不做设计源摄取，只做「真源 → 代码」；Figma→DSL 属上游 |
| MCP Server 封装 | 已提供稳定 CLI 与编程 API 作为挂载点，MCP server 未实现 |
| 审计落库（DB/日志文件） | 当前为 stdout + `generated-mapping.json` + git 追溯，无独立审计库 |
| 多语言方言 | 已实现 `dart` / `json` / `csharp`(Unity) / `ts`；`python` 为扩展点，未实现 |

## 开发

- Node 26（`volta` 已 pin）+ TypeScript（Node 类型剥离直跑）
- 测试：`npm test`（Node 内置 `node --test`）
- 详见 [DEVELOPMENT.md](./DEVELOPMENT.md)
