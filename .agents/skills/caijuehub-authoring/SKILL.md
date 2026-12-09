---
name: caijuehub-authoring
description: 在消费项目新增/修改运行时策略：写数据真源 TOML 与 caijue.toml 条目并选择生成产线（data/dart-const/custom）。
---

# SKILL: caijuehub-authoring

## 何时使用

在消费项目里新增/修改一条运行时策略：写 `*-rules.toml`（数据真源）与 `caijue.toml` 条目，并选择生成产线。

## 步骤

1. **写数据真源** `src/caijuehub/<name>-rules.toml`：只放数据（表/标量/数组），键用 camelCase 以便直出。
2. **选数据源** `source`：默认 `toml`（按扩展名）；`json`；`dsl`（配 `grammar="*.pegjs"` 由核心直译）；或 `--parser` 注入的自定义 id。
3. **选产线** `line_type`：
   - `data`：整体直出为目标语言常量（零业务代码）。
   - `dart-const`：只抽少量字段 → `export_name` + `fields`。
   - `custom`：需要计算/拼装 → 另写适配器（见 `caijuehub-adapter`）。
3. **写条目** `src/caijuehub/caijue.toml`：
   ```toml
   [[caijue]]
   id = "app-xxx"
   type = "strategy"
   description = "……"
   governance = [{ doc = "<需求/架构文档>", section = "<小节>", key_point = "……" }]
   rules = "<name>-rules.toml"
   line_type = "data"
   target = "dart"
   export_name = "xxxRaw"
   implementation = "lib/.../generated/xxx.dart"
   ```
4. `line_type="dart-const"` 时补 `fields = [[dart字段, section, toml键, 类型]]`，类型 ∈ num/bool/str/arr/str_arr；`section` 与 `dart字段` 均可写点路径以实现嵌套源→嵌套输出（如 `pages.work.taskCarousel.autoPlaySeconds`）。
5. 生成并校验：
   ```bash
   pnpm caijuehub:generate
   pnpm caijuehub:check
   ```

## 硬规则

- `governance` 必填（治理锚定），禁止裸条目。
- `index_only` 与 `rules/line_type` 互斥。
- 生成物勿手改 GENERATED 区；改真源后重新 generate。
