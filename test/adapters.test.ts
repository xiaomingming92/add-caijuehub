import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { loadAdapters } from "../src/adapters/load.ts";
import { runTranscribe } from "../src/core/engine.ts";

function setupCustomFixture(): { dir: string; config: string; adapters: string } {
  const dir = mkdtempSync(join(tmpdir(), "caijuehub-ad-"));
  mkdirSync(join(dir, "src/caijuehub"), { recursive: true });
  const config = join(dir, "src/caijuehub/caijue.toml");
  writeFileSync(
    config,
    `[[caijue]]
id = "app-custom"
type = "strategy"
description = "自定义产线示例"
governance = [{ doc = "d", section = "s", key_point = "k" }]
rules = "rules.toml"
line_type = "custom"
target = "dart"
implementation = "lib/gen/c.dart"
`,
    "utf8",
  );
  writeFileSync(join(dir, "src/caijuehub/rules.toml"), `[a]\nb = 1\n`, "utf8");
  const adapters = join(dir, "adapters.ts");
  writeFileSync(
    adapters,
    `export const generators = {\n  "app-custom": (rules: Record<string, unknown>) => "const customConst = " + JSON.stringify(rules) + ";",\n};\n`,
    "utf8",
  );
  return { dir, config, adapters };
}

test("custom 产线：加载适配器并产出（含区段）", async () => {
  const { dir, config, adapters } = setupCustomFixture();
  const generators = await loadAdapters(adapters);
  const result = runTranscribe({ config, root: dir, generators });
  assert.equal(result.ok, true);
  const out = readFileSync(join(dir, "lib/gen/c.dart"), "utf8");
  assert.match(out, /CAIJUE GENERATED START/);
  assert.match(out, /customConst/);
});

test("custom 产线：缺适配器时报错", () => {
  const { dir, config } = setupCustomFixture();
  const result = runTranscribe({ config, root: dir });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("custom 未注册生成器")));
});
