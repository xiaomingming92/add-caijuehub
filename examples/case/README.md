# 案例：场景 DSL → 多方言（Dart / Unity C#）

演示「需求/决策真源（DSL）→ 转译工具 → 多目标产物」的完整链路，同一份 DSL 直出两种引擎代码。
本案例是**可扩展的参考实现**：按 ADD「六件套」组织并给出扩展点，详见 [SPEC.md](./SPEC.md)。

## 输入

- `scene-dsl.pegjs`：DSL 语法（Peggy）。值支持：
  - `res://...` → 资源引用（IR `ref`）
  - `0:0.0, 500:1.0` → 时间线（IR `timeline`，time 严格递增）
  - 布尔 / 数字 / 普通字符串
- `scene.rules`：一份 DSL 实例：
  ```
  name = Level1
  size = 1280x720
  bg = res://bg/forest.png
  hero = res://sprites/hero.png
  opacity = 0.8
  fade = 0:0.0, 500:1.0, 1000:0.0
  ```
- `caijue.toml`：两条目，同一 `rules`/`grammar`，分别 `target=dart` 与 `target=csharp`。

## 一键体验（宣讲即时反馈）

在 add-caijuehub 根目录：

```bash
npm run demo
```

直接打印「DSL 输入 → 即时产物（Dart/C#）→ 幂等校验」，无需准备。

## 手动运行

```bash
node ../../src/cli.ts generate --config caijue.toml --root .
node ../../src/cli.ts check    --config caijue.toml --root .
```

产出：`out/scene.dart`、`out/SceneData.cs`（含机器转译区；`out/` 为示例输出，不提交）。

## 说明

- 同一 DSL → 不同方言，验证「语言中立 IR + 方言渲染」。
- 资源引用/时间线在各产物中保留 `$ref` / `time,value` 标记；具体资源加载与采样由消费方按标记实现。
- 端到端测试见 `test/case-scene.test.ts`。
