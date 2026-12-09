const vscode = require("vscode");

const REF_RE = /res:\/\/[^\s,;"']+/;

// 资源引用悬浮提示：即时反馈，说明会被 caijuehub 展开为 $ref
function hoverProvider() {
  return vscode.languages.registerHoverProvider("caijuehub-dsl", {
    provideHover(document, position) {
      const range = document.getWordRangeAtPosition(position, REF_RE);
      if (!range) return undefined;
      const ref = document.getText(range);
      const markdown = new vscode.MarkdownString(
        `**资源引用** \`${ref}\`\n\n由 caijuehub 展开为 \`$ref\` 标记；具体加载由消费方按标记实现。`,
      );
      markdown.isTrusted = true;
      return new vscode.Hover(markdown, range);
    },
  });
}

// 跳转定义：res://x/y.png → 工作区内匹配文件
function definitionProvider() {
  return vscode.languages.registerDefinitionProvider("caijuehub-dsl", {
    async provideDefinition(document, position) {
      const range = document.getWordRangeAtPosition(position, REF_RE);
      if (!range) return undefined;
      const ref = document.getText(range).replace(/^res:\/\//, "");
      const matches = await vscode.workspace.findFiles(
        `**/${ref}`,
        "**/node_modules/**",
        1,
      );
      return matches.map(
        (uri) => new vscode.Location(uri, new vscode.Position(0, 0)),
      );
    },
  });
}

// 把编辑器体验与 caijuehub 工具串起来：命令在终端执行 generate
function generateCommand() {
  return vscode.commands.registerCommand("caijuehub.generate", async () => {
    const folders = vscode.workspace.workspaceFolders;
    if (!folders || folders.length === 0) {
      vscode.window.showErrorMessage("请先打开一个项目文件夹");
      return;
    }
    const cwd = folders[0].uri.fsPath;
    const config = await vscode.window.showInputBox({
      prompt: "caijue.toml 路径（相对项目根）",
      value: "src/caijuehub/caijue.toml",
    });
    if (!config) return;
    const terminal = vscode.window.createTerminal({ name: "Caijuehub", cwd });
    terminal.show();
    terminal.sendText(`add-caijuehub generate --config ${config} --root .`);
  });
}

function activate(context) {
  context.subscriptions.push(
    hoverProvider(),
    definitionProvider(),
    generateCommand(),
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
