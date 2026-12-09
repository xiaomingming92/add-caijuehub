---
name: caijuehub-dialect
description: 为本工具新增一种目标语言/格式方言（renderer），含 Fangyan 接口、注册、测试与 golden。
---

# SKILL: caijuehub-dialect

## 何时使用

需要新增一种目标语言/格式（如 ts、python、yaml）的输出方言。

## 步骤

> 已有方言示例：`src/renderers/dart.ts`、`json.ts`、`csharp.ts`。

1. 新建 `src/renderers/<lang>.ts`，实现 `Fangyan`：
   ```ts
   import type { Fangyan, Literal } from "../core/types.ts";
   export const tsFangyan: Fangyan = {
     id: "ts",
     fileExtension: ".ts",
     supportsRegion: true,
     renderData(constName, value) {
       // 把中间数据树渲染为目标语言常量
       return `export const ${constName ?? "x"} = ${renderTs(value)} as const;`;
     },
   };
   ```
2. 在 `src/renderers/registry.ts` 注册：`{ ts: tsFangyan }`。
3. 中间数据树 `Literal` 的类型：string/int/float/bool/null/list/map；按目标语言映射。
4. 补 `test/renderers.test.ts` 用例 + 一个 golden 样例（`test/golden/`）。
5. 更新 `GUIDE.md`（支持的 target）与 `DEVELOPMENT.md` §4。

## 约定

- 有行注释的方言可支持「机器转译区 + 手写区」（`supportsRegion=true`）；纯数据格式（json/yaml）设 `false`，整文件生成。
- 引擎不感知具体语言；所有语言差异只在 renderer 内。
