import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = resolve("examples/vscode-dsl");

test("VS Code 示例：语法/语言/命令声明齐全且文件存在", () => {
  const pkg = JSON.parse(
    readFileSync(join(dir, "package.json"), "utf8"),
  ) as {
    main: string;
    contributes: {
      languages: { id: string; configuration?: string }[];
      grammars: { language: string; scopeName: string; path: string }[];
      commands: { command: string }[];
    };
  };

  assert.equal(existsSync(join(dir, pkg.main)), true);
  const language = pkg.contributes.languages.find(
    (l) => l.id === "caijuehub-dsl",
  );
  assert.ok(language);
  assert.ok(language?.configuration && existsSync(join(dir, language.configuration)));

  const grammar = pkg.contributes.grammars.find(
    (g) => g.language === "caijuehub-dsl",
  );
  assert.ok(grammar);
  assert.equal(grammar?.scopeName, "source.caijuehub-dsl");
  assert.ok(grammar?.path && existsSync(join(dir, grammar.path)));

  const grammarJson = JSON.parse(
    readFileSync(join(dir, grammar!.path), "utf8"),
  ) as { scopeName: string; patterns: unknown[]; repository: Record<string, unknown> };
  assert.equal(grammarJson.scopeName, "source.caijuehub-dsl");
  assert.ok(grammarJson.patterns.length > 0);
  assert.ok(grammarJson.repository.timeline);
  assert.ok(grammarJson.repository.reference);

  assert.ok(pkg.contributes.commands.some((c) => c.command === "caijuehub.generate"));

  // 打包就绪 + 即时反馈能力
  const pkgWithScripts = pkg as unknown as { scripts?: Record<string, string> };
  assert.ok(pkgWithScripts.scripts?.package);
  assert.equal(existsSync(join(dir, ".vscodeignore")), true);

  const extensionSource = readFileSync(join(dir, pkg.main), "utf8");
  assert.match(extensionSource, /registerHoverProvider/);
  assert.match(extensionSource, /registerDefinitionProvider/);
  assert.match(extensionSource, /caijuehub\.generate/);

  // 行业应用样例：打开即可看到高亮/跳转
  assert.equal(existsSync(join(dir, "samples/scene.rules")), true);
  assert.equal(existsSync(join(dir, "samples/assets/bg/forest.png")), true);
  assert.equal(existsSync(join(dir, "samples/assets/sprites/hero.png")), true);
});
