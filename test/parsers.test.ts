import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { runTranscribe } from "../src/core/engine.ts";

const governance = `governance = [{ doc = "d", section = "s", key_point = "k" }]`;

function makeDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "caijuehub-parse-"));
  mkdirSync(join(dir, "src/caijuehub"), { recursive: true });
  return dir;
}

function writeConfig(dir: string, body: string): string {
  const config = join(dir, "src/caijuehub/caijue.toml");
  writeFileSync(config, body, "utf8");
  return config;
}

test("内置 json 解析器", () => {
  const dir = makeDir();
  writeFileSync(
    join(dir, "src/caijuehub/rules.json"),
    JSON.stringify({ themeToggle: true, autoPlaySeconds: 6 }),
    "utf8",
  );
  const config = writeConfig(
    dir,
    `[[caijue]]
id = "json-policy"
type = "strategy"
description = "json 源"
${governance}
rules = "rules.json"
source = "json"
line_type = "data"
target = "dart"
export_name = "jsonPolicy"
implementation = "out/json.dart"
`,
  );
  const result = runTranscribe({ config, root: dir });
  assert.equal(result.ok, true);
  const out = readFileSync(join(dir, "out/json.dart"), "utf8");
  assert.match(out, /'themeToggle': true/);
  assert.match(out, /'autoPlaySeconds': 6/);
});

test("DSL 直译：grammar 编译并解析", () => {
  const dir = makeDir();
  const grammarSource = readFileSync(
    resolve("examples/dsl/app-policy.pegjs"),
    "utf8",
  );
  writeFileSync(join(dir, "src/caijuehub/g.pegjs"), grammarSource, "utf8");
  writeFileSync(
    join(dir, "src/caijuehub/rules.dsl"),
    'themeToggle = true\nautoPlaySeconds = 6\ngreeting = "nihao"\n',
    "utf8",
  );
  const config = writeConfig(
    dir,
    `[[caijue]]
id = "dsl-policy"
type = "strategy"
description = "dsl 源"
${governance}
rules = "rules.dsl"
source = "dsl"
grammar = "g.pegjs"
line_type = "data"
target = "dart"
export_name = "dslPolicy"
implementation = "out/dsl.dart"
`,
  );
  const result = runTranscribe({ config, root: dir });
  assert.equal(result.ok, true);
  const out = readFileSync(join(dir, "out/dsl.dart"), "utf8");
  assert.match(out, /'themeToggle': true/);
  assert.match(out, /'autoPlaySeconds': 6/);
  assert.match(out, /'greeting': 'nihao'/);
});

test("未知数据解析器报错", () => {
  const dir = makeDir();
  writeFileSync(join(dir, "src/caijuehub/rules.txt"), "x = 1\n", "utf8");
  const config = writeConfig(
    dir,
    `[[caijue]]
id = "bad-policy"
type = "strategy"
description = "未知源"
${governance}
rules = "rules.txt"
source = "nope"
line_type = "data"
target = "dart"
export_name = "bad"
implementation = "out/bad.dart"
`,
  );
  const result = runTranscribe({ config, root: dir });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("未知数据解析器")));
});
