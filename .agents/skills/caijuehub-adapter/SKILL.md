---
name: caijuehub-adapter
description: 为 custom 产线编写消费方业务生成器适配器（generators: Record<id,(rules)=>string>），含契约与 few-shot。
---

# SKILL: caijuehub-adapter

## 何时使用

条目 `line_type = "custom"`，需要「业务需要啥生成啥」的自定义代码生成（计算/裁剪/拼装/非数据代码）。

## 步骤

1. 在消费项目建 `src/caijuehub/adapters.ts`：
   ```ts
   import { defineAdapters } from "@add-coder/caijuehub";
   export const generators = defineAdapters({
     "<条目id>": (rules) => `/* 目标语言源码 */`,
   });
   ```
2. `caijue.toml` 条目设 `line_type = "custom"`，`implementation` 指向产物路径；`id` 与 `generators` 的 key 一致。
3. 运行：
   ```bash
   add-caijuehub generate --config src/caijuehub/caijue.toml --root . --adapters src/caijuehub/adapters.ts
   ```

## 契约

- `generator(rules: Record<string, unknown>) => string`，返回目标语言源码文本。
- 引擎负责文件头、机器转译区/手写区包装与落盘；generator 只产出 body。
- 模块必须导出 `generators` 对象，且每个 generator 是函数，否则报错中止。

## few-shot

```ts
"feature-flags": (rules) => {
  const flags = (rules.featureFlags ?? {}) as Record<string, unknown>;
  return `const featureFlags = <String, Object?>{${Object.entries(flags)
    .map(([k, v]) => `'${k}': ${String(v)}`).join(", ")}};`;
},
```

更多见 `docs/adapter-contract.md` 与 `examples/adapters/example-adapter.ts`；golden 见 `test/golden/adapters/`。
