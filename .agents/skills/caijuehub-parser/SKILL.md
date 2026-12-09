---
name: caijuehub-parser
description: 为转译器接入自定义输入源：DSL（source=dsl + grammar，核心 peggy 直译）或自定义解析器模块（--parser），契约与示例。
---

# SKILL: caijuehub-parser

## 何时使用

需要让转译器直接吃一种**自定义 DSL** 或**非 TOML/JSON 的输入格式**。

## 方式一：DSL 直译（推荐，核心内置 peggy）

1. 在消费项目写 grammar（Peggy/PEG.js 语法），`start` 规则返回对象：
   ```
   start = first:line rest:(nl line)* nl? { /* 返回 {k:v} 对象 */ }
   ```
2. 写 DSL 文本文件（如 `app-policy.rules`）。
3. `caijue.toml` 条目：
   ```toml
   rules = "app-policy.rules"
   source = "dsl"
   grammar = "app-policy.pegjs"   # 相对 caijue.toml
   ```
4. `pnpm caijuehub:generate` —— 核心用 peggy 编译 grammar 后直译。

参考：`examples/dsl/`、`test/parsers.test.ts`。

## 方式二：自定义解析器（--parser）

1. 写模块：
   ```ts
   export const parsers = {
     mini: { id: "mini", parse: (text) => ({ /* 对象 */ }) },
   };
   ```
2. 命令加 `--parser src/caijuehub/parsers.ts`；条目 `source = "mini"`。

## 契约

- `parse(text: string, ctx: { file: string }) => Record<string, unknown>`
- 必须确定性、无网络；根结果必须是对象。
- 解析失败/未知解析器 → 生成中止并报错（fail-closed）。

## 硬规则

- 不要在渲染层（renderer）解析源文本；解析只发生在 SourceParser。
- DSL grammar 的 `$` 需括起完整表达式（如 `$([0-9]+)`），否则会返回字符数组。
