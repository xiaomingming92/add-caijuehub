# 示例：VS Code DSL 语法高亮 + 一键生成（add-coder-caijuehub-dsl）

把「DSL 编写体验」与「caijuehub 生成」串成闭环：编辑器里高亮，命令里生成。

## 内容
- `syntaxes/caijuehub-dsl.tmLanguage.json`：TextMate 语法，高亮：
  - 注释（`#`）
  - 键与 `=`（`entity.name.tag` / `operator`）
  - 资源引用 `res://...`
  - 时间线 `time:value`（`constant.numeric.timeline`）
  - 布尔 / 数字 / 字符串
- `language-configuration.json`：行注释 `#`、引号自动闭合。
- `extension.js`：
  - **悬浮提示（hover）**：悬停 `res://...` 显示资源引用说明（即时反馈）。
  - **跳转定义（go to definition）**：`res://x/y.png` → 工作区内匹配文件。
  - **命令** `Caijuehub: Generate`：终端执行 `add-caijuehub generate --config <caijue.toml> --root .`
- `package.json`：语言 + 语法 + 命令 + 打包脚本。

## 运行（开发模式）
1. 用 VS Code 打开本目录（`examples/vscode-dsl`）。
2. 按 `F5` 启动「扩展开发宿主」。
3. 打开任意 `.rules` / `.caijuehub` 文件即可看到高亮；命令面板执行 `Caijuehub: Generate` 触发生成。

## 打包与发布
```bash
cd examples/vscode-dsl
npx @vscode/vsce package     # 生成 .vsix，可离线安装
# npx @vscode/vsce publish   # 需先在 marketplace 建 publisher 并登录
```
- 产物 `.vsix` 双击即可安装，读者**安装后立刻看到高亮/悬浮/跳转**的即时反馈。
- 发布前建议确认 `publisher`、`license`、`repository` 字段（示例默认 `publisher: add`）。

## 行业应用（完整的即时反馈）

这不仅是“高亮插件”，而是 caijuehub 在真实行业场景的完整即时反馈：

- **角色用 DSL 表达**：策划写关卡/场景、美术/TA 填资源引用（`res://...`）、程序配时间线。
- **编辑器即时反馈**：打开 `samples/scene.rules` 立刻看到高亮；悬停 `res://` 看说明；`Ctrl/Cmd+Click` 跳到 `samples/assets/...`。
- **一键出产物**：命令 `Caijuehub: Generate` 生成 Dart / Unity C#，把“写的 DSL”变成“可用的代码/资源引用”。
- **可分发**：打包 `.vsix`，读者即装即见——安装当下就是即时反馈，无需先读长文。

> 一句话：从「行业角色用 DSL 表达」到「编辑器即时可见」到「一键生成产物」，这是 caijuehub 行业应用的完整闭环；`npm run demo` 则是同一能力的技术可能性速览。

## 与案例的关系
高亮语法与 `examples/case/scene-dsl.pegjs` 的 DSL 形态一致：同一份 DSL，编辑时有高亮，保存后由 caijuehub 生成多方言产物——体现「需求 → DSL → 工具 → 产物」的闭环。
