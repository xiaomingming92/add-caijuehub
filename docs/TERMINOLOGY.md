# 术语清单（自造术语用中文，代码用拼音）

> 规则（口径：只坚持「行业无既定英文 + ADD 首次声明」的自造术语）：
> 1. **自造术语**（行业无既定英文，且由 ADD 首次声明）→ 术语用中文，代码标识用**拼音**（类型 Pascal、函数 camel、常量 UPPER）。
> 2. **行业已有既定英文的术语**（parser / renderer / generator / literal / timeline / frame / IR / DSL / JSON / TOML…）→ 一律保留英文，不因「中文优先」而拼音化。
> 3. **外部契约键 / 跨语言标记**（TOML/JSON schema 字段、CLI 参数、文件扩展名、注释标记）→ **与契约定义保持一致**：契约里是什么就用什么，不因「中文优先」改写，也不预设「必须英文」。契约优先。
> 4. **反查**：`npm run check:terminology`（禁词扫描）+ 代码评审；新增自造术语必须先登记本清单并决定代码标识。
>
> **判定三步**：① 行业有无既定英文？有 → 保留英文；② 无，且是否 ADD 首次声明？是 → 中文术语 + 代码拼音；③ 该标识是否为对外契约键/跨语言标记？是 → **与契约定义完全一致**（契约里是什么就用什么，不预设语言）。

## 1. 清单

| 中文术语 | 规范代码标识 | 类别 | 状态 |
|---|---|---|---|
| 方言 | `Fangyan`、`xxFangyan`、`getFangyan` / `listFangyan`、`FANGYAN` | 自造 | ✅ 已按拼音（原 `Dialect`） |
| 裁决条目 | `CaijueEntry`、`CaijueEntrySchema` | 自造（caijue=裁决） | ✅ 拼音 |
| 治理锚定 / 治理契约 | `governance`（TOML 键） | 外部契约键 | ⚠️ 与契约一致（现状键名 `governance`） |
| 生成产线 | `line_type` | 外部契约键 | ⚠️ 与契约一致（现状键名 `line_type`） |
| 数据源 / 语法 / 目标 / 实现路径 / 字段 / 导出名 | `source` / `grammar` / `target` / `implementation` / `fields` / `export_name` | 外部契约键 | ⚠️ 与契约一致 |
| 机器转译区 / 手写区 | `CAIJUE GENERATED START/END`、`USER CODE` | 跨语言注释标记 | ⚠️ 与契约一致（标记原文） |
| 渲染器 | `renderData`、`renderers/` | 行业术语（renderer） | ✅ 保留 |
| 输入解析器 | `SourceParser`、`loadParsers` | 行业组合（parser） | ✅ 保留（行业术语） |
| 业务生成器 | `CustomGenerator(s)`、`loadAdapters` | 行业组合（generator） | ✅ 保留（行业术语） |
| 中间数据树 | `Literal`、`LiteralSchema` | 行业（literal / IR） | ✅ 保留（行业术语） |
| 时间线帧 | `TimelineFrame` | 行业组合（timeline+frame） | ✅ 保留（行业术语） |
| 词法/语法编译 | `loadDslParser`、`peggy` | 行业术语 | ✅ 保留（行业术语） |

> 判定：以上均为行业已有既定英文的术语，按规则保留英文，不做拼音化。
> 本仓中“ADD 首次声明”的自造术语仅：方言（`Fangyan`）、裁决（`Caijue`）；两者代码均为拼音。

## 2. 反查（禁词）

- 禁词（自造术语若仍用英文，则禁）：`Dialect`（应为 `Fangyan`）。
- 执行：`npm run check:terminology`；命中即失败。
- 新增自造术语时：先在本清单登记 → 决定拼音标识 → 如需，把旧英文词加入禁词。

## 3. 已知例外与迁移成本

- 外部契约键（`governance` / `line_type` / `source` / `grammar` / `target` / `implementation` / `export_name` / `fields`）：代码标识**跟随契约定义**；若将来契约改为中文/拼音键，代码同步改（需迁移所有 `caijue.toml`、文档与生成映射）。
- 跨语言注释标记 `CAIJUE GENERATED START/END`、`USER CODE`：各语言实现必须与标记定义**逐字一致**（契约即标记原文）。
