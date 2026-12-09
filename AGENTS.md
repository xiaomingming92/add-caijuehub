# AGENTS.md — add-caijuehub 协作约定

## 定位

通用 caijuehub 转译工具：数据真源（TOML）→ 中间数据树 → 语言方言 → 带「机器转译区 + 手写区」的产物。
- 只管**运行时**策略生成，不承载业务规则。
- 业务真源在消费项目 `src/caijuehub/*.toml`；业务生成器在消费方适配器模块。

## 硬约束（不可违反）

1. **引擎语言中立**：不得在引擎写死某语言的扩展名/语法；语言差异只落在 `src/renderers/<lang>.ts`。
2. **手写区保留**：`GENERATED_END` 之后内容重生成必须原样保留。
3. **确定性**：同输入产物字节一致；`check` 不一致非零退出且不改盘。
4. **原子写**：临时文件 + rename。
5. **治理锚定必填**：`governance` 为空或缺 `doc/section/key_point` 必须报错。
6. **未知字段拒绝**；`index_only` 与 `rules/line_type` 互斥；`data` 需 `target`；`dart-const` 需 `export_name` + `fields`。
7. **术语用中文**：仅「行业无既定英文 + ADD 首次声明」的自造概念用中文（方言、裁决），代码用拼音；其余行业术语保留英文；对外契约键/跨语言标记**与契约定义保持一致**（契约里是什么就用什么）。
8. **输入源统一经 `SourceParser`**：`source` ∈ `toml/json/dsl/自定义`；DSL 由核心用 peggy 编译（`source=dsl`+`grammar`），不得在渲染层直接解析源文本；自定义解析器经 `--parser` 注入，`parse` 必须确定性、无网络。
9. **IR 语义节点**：`ref`（资源引用，`$ref`）、`timeline`（时间线，`$timeline` 且 time 严格递增）由 `toml-to-literal` 解析并校验；各方言展开为带标记的普通结构，不引入运行时类型依赖。

## 目录职责

- `src/core/**` 引擎核心（解析/校验/工厂/主循环）。
- `src/renderers/**` 目标语言方言。
- `src/adapters/**` 业务适配器契约与加载。
- `src/cli.ts` 命令；`examples/**` 示例；`docs/**` 文档；`test/**` 测试（含 golden）。

## 施工流程

- 改行为：先更新 `DEVELOPMENT.md`/`GUIDE.md`/`docs/adapter-contract.md` 对应描述，再改代码。
- 加方言/产线：按 `DEVELOPMENT.md` §4/§5 步骤，并补单测与 golden。
- 改完跑 `npm test`，全绿再交付；不留生成物/临时文件。

## 与消费方的契约

- 条目：`caijue.toml` 的 `[[caijue]]`（见 GUIDE §3）。
- 适配器：`generators: Record<id,(rules)=>string>`（见 `docs/adapter-contract.md`）。
- 命令：`add-caijuehub generate|check --config … --root … [--adapters …]`。

## Skills

仓库内技能（`.agents/skills/`）：
- `caijuehub-authoring`：写 rules TOML 与 caijue.toml 条目、选产线。
- `caijuehub-adapter`：写 custom 业务生成器（适配器）。
- `caijuehub-dialect`：新增目标语言方言。
