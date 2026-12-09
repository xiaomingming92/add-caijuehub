# DEVELOPMENT（维护者指南）

## 1. 定位与边界

- 本仓 = **通用转译工具**（引擎 + 方言 + CLI + 契约），**不含任何业务规则**。
- 业务真源在各消费项目 `src/caijuehub/*.toml`；业务生成器在消费方适配器模块。
- 与 `add-coder`（开源）的关系：其管研发过程；本仓只做运行时策略生成。

## 2. 架构

```
TOML 数据真源 ──parse(smol-toml)──► 中间数据树(Literal)
   ──方言(dart/json).renderData / custom.generator──► 产物内容
   ──区段合并(GENERATED/USER) + 原子写──► 文件
```

分层：
- `src/core/types.ts`：**类型与校验的唯一真源**——zod schema（`LiteralSchema`/`CaijueEntrySchema`/`FieldSpecSchema`…）并 `z.infer` 出 TS 类型；`Fangyan`/`SourceParser`/`CustomGenerators` 为函数型接口。
- `src/core/toml-to-literal.ts`：TOML → `Literal`（及 `literalToPlain`）；识别语义标签 `$ref`（资源引用）、`$timeline`（时间线，time 严格递增）。
- `src/core/reader.ts`：zod 条目结构校验（必填/治理锚定/未知字段/互斥/产线约束）。
- `src/core/factories.ts`：`dart-const` 声明式字段工厂。
- `src/core/engine.ts`：主循环（解析→校验→分派→区段→原子写→映射→check）。
- `src/renderers/{dart,json,csharp,ts,registry}.ts`：方言渲染器（Dart / JSON / Unity C# / TypeScript）。
- `src/adapters/{load,contract}.ts`：业务适配器加载与契约。
- `src/parsers/{builtin,load,grammar}.ts`：输入解析器——TOML/JSON 内置、自定义 parser 加载、DSL grammar 直译（peggy 编译）。
- `src/cli.ts`：命令入口。

## 3. 不变量（改代码前先读）

- **产物语言由方言决定**，引擎不写死扩展名/语法。
- **手写区永不丢失**：`GENERATED_END` 之后的内容重生成保留。
- **确定性**：同输入 → 产物字节一致；`check` 不一致非零退出。
- **原子写**：临时文件 + rename，失败保留上一版。
- **治理锚定必填**：无 `governance` 的条目拒绝生成。
- **嵌套支持**：`data` 产线递归直出整棵数据树；`dart-const` 的 `section` 与 `dartField` 均支持点路径（嵌套源 → 嵌套输出）。
- **生成物不进消费方源码真源**：产物归生成器写，不手改 GENERATED 区。

## 4. 加一种目标语言（方言）

1. 新建 `src/renderers/<lang>.ts`，实现 `Fangyan`：`id`、`fileExtension`、`supportsRegion`、`renderData(constName, Literal)`。
2. 在 `src/renderers/registry.ts` 注册。
3. 增加 renderers 单测 + 一个 golden 样例。

## 5. 加一种产线（line_type）

1. `types.ts` 的 `LineType` 增加取值；
2. `reader.ts` 的 zod enum 与约束 refine；
3. `engine.ts` 分派分支；
4. 补单测（正/反例）与文档（GUIDE/本文件/adapter-contract）。

## 6. 测试与确定性

- `npm test`：Node 内置 `node --test`（`test/*.test.ts`）。
- 覆盖：core（校验/工厂）、renderers、engine（生成/手写区/幂等/check）、adapters（custom）、golden。
- golden：`test/golden/adapters/`（输入 + expected.dart + 断言），golden 测试会清理临时映射文件。

## 7. 环境

- Node 26（`volta pin`）；TypeScript 由 Node 类型剥离直跑（无构建步骤）。
- `.npmrc`：engine-strict / save-exact。
- 依赖：`smol-toml`（TOML）、`zod`（校验）。

## 7.1 输入解析器与 DSL（v3.2）

- 数据源解析统一经 `SourceParser` 产出普通对象；条目 `source` 选择解析器：`toml`（默认）/`json`/`dsl`/自定义 id。
- **DSL 直译**：`source="dsl"` + `grammar="*.pegjs"`，核心用 `peggy` 在运行时编译 grammar（按路径+内容缓存），`start` 返回对象。
- **自定义解析器**：`--parser module.ts`，模块导出 `parsers` 映射或 `parser` 单例；`parse(text,{file})` 必须返回对象、纯函数、无网络。
- 加解析器步骤：`src/parsers/` 实现/注册 → 补 `test/parsers.test.ts` 用例 → 更新 GUIDE §9。
- 依赖：`peggy`（核心内置 DSL 编译，见 package.json）。

## 8. 提交前自检

- [ ] `npm test` 全绿
- [ ] `README/GUIDE/DEVELOPMENT/AGENTS` 与实现一致
- [ ] 无生成物或临时映射文件残留
