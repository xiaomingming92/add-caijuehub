# GUIDE（消费方接入指南）

> 面向：在业务项目里用 `@add-coder/caijuehub` 生成运行时策略的开发者。

## 1. 安装 / 链接

- 已发布：`pnpm add -D @add-coder/caijuehub`
- 本地私包（推荐开发期）：`package.json`
  ```json
  "devDependencies": { "@add-coder/caijuehub": "link:../add-caijuehub" }
  ```
  `link:` 不会安装被链包的依赖，需其依赖已就绪。

## 2. 目录约定（消费方）

```
<项目>/
├── src/caijuehub/
│   ├── caijue.toml              # 条目索引
│   ├── app-*-rules.toml        # 数据真源
│   └── adapters.ts             # 可选：custom 产线的业务生成器
└── lib/.../generated/*.dart    # 生成产物（勿手改 GENERATED 区）
```

## 3. caijue.toml 条目

```toml
[[caijue]]
id = "app-display-policy"            # 唯一；custom 时作为 generators 的 key
type = "strategy"
description = "……"
governance = [                        # 必填：治理锚定（治理契约）
  { doc = "docs/01 架构/...md", section = "首页工作台", key_point = "……" },
]
rules = "app-display-rules.toml"     # 生成类必填：数据真源
line_type = "data"                   # data | dart-const | custom
target = "dart"                      # data 必填：dart | json
export_name = "appDisplayPolicyRaw"  # data/dart-const 的 Dart 常量名
implementation = "lib/app/lifecycle/generated/app_display_policy.dart"
```

可选字段：`approval`（默认 `auto`）、`status`、`inputs`/`outputs`、`index_only`（纯文档指针，与 rules/line_type 互斥）、`note`。

## 4. 三种产线

| line_type | 适用 | 业务代码 |
|---|---|---|
| `data` | 把 `rules.toml` 整体直出为目标语言常量 | 零 |
| `dart-const` | 按 `export_name` + `fields` 抽取少量字段为 Dart 常量（类型 num/bool/str/arr/str_arr） | 零 |
| `custom` | 需要计算/裁剪/拼装/非数据代码 | 写适配器 |

`dart-const` 示例（`section` 取嵌套源，`dartField` 点路径产嵌套输出）：
```toml
line_type = "dart-const"
export_name = "appDisplayConfig"
fields = [
  ["global.themeToggle", "global", "themeToggle", "bool"],
  ["pages.work.taskCarousel.autoPlaySeconds", "pages.work.taskCarousel", "autoPlaySeconds", "num"],
  ["pages.work.taskCarousel.enableLoop", "pages.work.taskCarousel", "enableLoop", "bool"],
]
```
> 纯数据整棵树直出用 `data`（天然递归嵌套）；只挑字段组成**嵌套**常量用 `dart-const`。

## 5. custom 适配器

```ts
// src/caijuehub/adapters.ts
import { defineAdapters } from "@add-coder/caijuehub";

export const generators = defineAdapters({
  "app-xxx": (rules) => `const xxx = /* 目标语言源码 */;`,
});
```
运行：`add-caijuehub generate --config src/caijuehub/caijue.toml --root . --adapters src/caijuehub/adapters.ts`
契约与 few-shot 见 [docs/adapter-contract.md](./docs/adapter-contract.md)。

## 6. 命令与 package.json

```json
"scripts": {
  "caijuehub:generate": "add-caijuehub generate --config src/caijuehub/caijue.toml --root .",
  "caijuehub:check": "add-caijuehub check --config src/caijuehub/caijue.toml --root ."
}
```
- `generate`：写产物 + `src/caijuehub/generated-mapping.json` + 审计。
- `check`：只比对不写，不一致非零退出（用于 CI）。

## 7. 产物形态

```dart
// 由 caijuehub 转译工具自动生成，勿手改 GENERATED 区；……

// >>> CAIJUE GENERATED START >>>
const Map<String, Object?> xxx = <String, Object?>{ ... };
// <<< CAIJUE GENERATED END <<<

// >>> USER CODE >>>  ← 人可追加，重生成保留
// <<< USER CODE <<<
```
`json` 方言为整文件 JSON（数据格式无注释，故无区段）。

## 8. 排错

| 现象 | 原因 / 处置 |
|---|---|
| `未知字段 xxx` | 条目含未声明字段 |
| `治理锚定不完整` / `治理锚定缺 …` | `governance` 为空或缺 doc/section/key_point |
| `index_only 与 rules/line_type 互斥` | 二选一 |
| `data 产线需 target` | `data` 必须写 `target` |
| `custom 未注册生成器` | 未传 `--adapters` 或 id 不匹配 |
| `产物不一致`（check） | 手改过 GENERATED 区或忘记 generate |
| `未知数据解析器` | `source` 指向未注册的 parser |
| `数据源解析失败` | DSL/JSON/TOML 解析报错，见错误详情 |

## 9. 自定义输入 DSL（`source="dsl"` / `--parser`）

### 9.1 内置解析器
- `toml`（默认，按 `.toml`）
- `json`（按 `.json`，或 `source="json"`）

### 9.2 DSL 直译（核心内置 peggy 编译）
条目声明语法文件，工具**直接编译 DSL 并直译**为代码，无需消费方预编译：
```toml
source = "dsl"
grammar = "app-policy.pegjs"   # 相对 caijue.toml 目录
rules = "app-policy.rules"     # DSL 文本
line_type = "data"
target = "dart"
export_name = "appPolicy"
implementation = "lib/.../generated/app_policy.dart"
```
- 示例：`examples/dsl/{app-policy.pegjs, app-policy.rules, caijue.toml}`
- grammar 的 `start` 规则必须返回一个**对象**（由引擎转中间数据树）。

### 9.3 自定义解析器模块（`--parser`）
若已有现成解析器（如自研/其它生成器产物），可注入：
```ts
// src/caijuehub/parsers.ts
export const parsers = {
  mini: {
    id: "mini",
    parse: (text) => ({ /* 返回对象 */ }),
  },
};
```
```bash
add-caijuehub generate --config ... --root . --parser src/caijuehub/parsers.ts
```
条目用 `source = "mini"` 指定。契约：`parse(text, { file }) => Record<string, unknown>`，确定性、无网络。

## 10. 目标方言与 IR 语义节点

### 10.1 方言
| target | 说明 | 扩展名 |
|---|---|---|
| `dart` | Flutter/Dart 常量 | `.dart` |
| `json` | 整文件 JSON | `.json` |
| `csharp` | Unity C# 静态类（`Dictionary<string,object?>` 结构） | `.cs` |
| `ts` | TypeScript 常量（`export const x = {...} as const`） | `.ts` |

### 10.2 IR 语义节点（TOML 标签）
- 资源引用：`sprite = { "$ref" = "res://sprites/hero.png" }`
- 时间线：`fade = { "$timeline" = [ { time = 0, value = 0.0 }, { time = 0.5, value = 1.0 } ] }`（`time` 必须严格递增）

各方言把它们展开为带 `$ref` / `time,value` 标记的普通结构（零运行时依赖，消费方按标记读取）。
