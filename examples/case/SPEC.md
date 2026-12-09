# 案例规格：场景 DSL（参考实现 · 六件套）

> 本案例不是演示片段，而是一个**可扩展的参考实现**：按 ADD Spec 的「六件套」合同面组织，并给出扩展点。
> 对应真源：`examples/case/{scene-dsl.pegjs, scene.rules, caijue.toml}`；验证：`test/case-scene.test.ts`。

## 1. 合同面（六件套 + 数据流连接）

> 六件套 = 三模型（业务 / 交互 / 数据）+ 三控制（控制函数 / 策略裁决 / 关键算法）；数据流连接六个面，不作为第七件。

| 件 | 本案例对应 | 落点 |
|---|---|---|
| 业务模型 | 场景（Level1）：名称、尺寸、资源引用、时间线；成立条件：`res://` 引用非空、时间线 `time` 严格递增 | `scene.rules`、`examples/case/README.md` |
| 交互模型 | 作者编写 DSL（VS Code 高亮/hover/跳转）→ 命令触发生成；无运行时 UI | `examples/vscode-dsl/`、`caijue.toml` 的 `caijuehub.generate` |
| 数据模型 | DSL 文本 → 中间数据树（map/list/ref/timeline）；条目由 `CaijueEntrySchema` 约束 | `src/core/types.ts`（zod）、`src/core/toml-to-literal.ts` |
| 数据流 | 需求/治理锚定 → `scene.rules` → IR → 方言产物 → `check` 反馈 | `caijue.toml`、`src/core/engine.ts` |
| 控制函数 | peggy 解析（`SourceParser`）、IR 转换、方言渲染（`Fangyan`）、区段合并/原子写 | `src/parsers/grammar.ts`、`src/renderers/*`、`src/core/engine.ts` |
| 策略裁决 | 条目 `line_type=data` + `target=dart|csharp` 选择产线与方言；治理锚定必填 | `caijue.toml`、`src/core/reader.ts` |
| 关键算法 | 时间线严格递增校验、IR 递归转换、幂等 `check`、手写区保留 | `src/core/toml-to-literal.ts`、`src/core/engine.ts` |

## 2. 需求与治理锚定

- 需求来源：`docs/roadmap.md` §3「外推到游戏渲染：要素同构」。
- 治理锚定：`caijue.toml` 每条 `governance` 指向 roadmap 对应小节；改需求→改 DSL→重生成，链条可追溯。

## 3. 可扩展点（新增能力按此扩展，不破坏六件套）

1. **新增值类型**（如 `color`、`ref` 的扩展）：
   - grammar 增加规则 → `toml-to-literal` 识别标签并产出新 `kind`（或复用 ref/timeline）→ **所有方言** `renderData` 增加该 kind 的渲染分支 → 补测试/golden。
2. **新增目标方言**（如 WebGL / YAML）：
   - 新建 `src/renderers/<lang>.ts` 实现 `Fangyan` → `registry` 注册 → `caijue.toml` 增加 `target` → 补测试。
3. **新增字段/结构**：
   - 改 `scene.rules`；若涉及新语法，改 grammar；产物自动跟随（data 产线零业务代码）。
4. **新增校验**：
   - 语义不变量（如数值范围）加在 `toml-to-literal` 或 `CaijueEntrySchema` 的 refine；错误 fail-closed。
5. **新增消费方绑定**：
   - 产物对 `$ref` / `time,value` 保留标记；资源加载/时间线采样由消费方按标记实现（Dart/Unity/Web）。

## 4. 验收

- `node --test test/case-scene.test.ts`：同一 DSL 产 Dart 与 C#，含 `$ref`/timeline，`check` 幂等。
- `node src/cli.ts generate --config examples/case/caijue.toml --root <out>`：产物符合期望。
- 术语：自造术语中文/拼音（`Fangyan`），行业术语英文，契约键与契约一致（见 `docs/TERMINOLOGY.md`）。
