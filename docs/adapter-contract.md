# 适配器契约（业务生成器）

> 版本：`caijuehub/adapter-contract/v1` · 机器可读常量：`src/adapters/contract.ts` 的 `ADAPTER_MODULE_CONTRACT`

## 1. 契约

消费方（业务项目）提供适配器模块，导出 `generators`：

```ts
// src/caijuehub/adapters.ts
import { defineAdapters } from "@add-coder/caijuehub";

export const generators = defineAdapters({
  // key = caijue.toml 条目的 id
  "app-xxx": (rules) => `const xxx = /* ... */;`, // 返回目标语言源码文本
});
```

- 加载：`add-caijuehub generate --config <caijue.toml> --root <项目根> --adapters <adapters.ts>`
- `rules`：该条目 `rules = "*.toml"` 解析后的对象（`Record<string, unknown>`）。
- 返回：一段目标语言源码文本；引擎负责文件头、机器转译区/手写区包装与落盘。
- 触发：`caijue.toml` 条目 `line_type = "custom"`；`id` 必须与 `generators` 的 key 对齐。

### 校验与错误
- 模块不存在 → 报错中止。
- 未导出 `generators` 对象 → 报错中止。
- 某个 generator 不是函数 → 报错中止。
- 条目 `custom` 但缺适配器或未注册该 `id` → 报错中止该条目。

## 2. few-shot

**例 1：布尔开关 → Dart 常量**
```ts
"feature-flags": (rules) => {
  const flags = (rules.featureFlags ?? {}) as Record<string, unknown>;
  const entries = Object.entries(flags).map(([k, v]) => `'${k}': ${String(v)}`).join(", ");
  return `const featureFlags = <String, Object?>{${entries}};`;
}
```

**例 2：路由白名单 → Dart 列表**
```ts
"route-whitelist": (rules) => {
  const routes = (rules.routes ?? []) as string[];
  return `const routeWhitelist = <Object?>[${routes.map((r) => `'${r}'`).join(", ")}];`;
}
```

**例 3：计算派生表（非纯数据，适合 custom）**
```ts
"threshold-table": (rules) => {
  const t = (rules.thresholds ?? {}) as Record<string, number>;
  const rows = Object.entries(t).map(([k, v]) => `'${k}': ${v * 2}`).join(", ");
  return `const thresholdTable = <String, Object?>{${rows}};`;
}
```

## 3. golden example

见 `test/golden/adapters/`：
- `rules.toml` + `adapter.ts` + `caijue.toml`（输入）
- `expected.dart`（期望产物）
- `test/golden.test.ts` 运行引擎并断言生成物与 `expected.dart` 逐字节一致

## 4. 何时用 data 而非 custom

- 纯数据（把 `rules.toml` 整体或子结构直出为目标语言常量）：用 `line_type = "data"`，零业务代码。
- 只需按字段抽取少量值成 Dart 常量：用 `line_type = "dart-const"`（`export_name` + `fields`），零业务代码。
- 需要计算/裁剪/拼装/非数据代码：用 `line_type = "custom"` + 本适配器。
