import { test } from "node:test";
import assert from "node:assert/strict";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { runTranscribe } from "../src/core/engine.ts";

function setupFixture(): { dir: string; config: string } {
  const dir = mkdtempSync(join(tmpdir(), "caijuehub-"));
  mkdirSync(join(dir, "src/caijuehub"), { recursive: true });
  const config = join(dir, "src/caijuehub/caijue.toml");
  writeFileSync(
    config,
    `[[caijue]]
id = "app-x"
type = "strategy"
description = "示例"
governance = [{ doc = "d", section = "s", key_point = "k" }]
rules = "rules.toml"
line_type = "data"
target = "dart"
export_name = "xPolicy"
implementation = "lib/gen/x.dart"
`,
    "utf8",
  );
  writeFileSync(
    join(dir, "src/caijuehub/rules.toml"),
    `[policy]\nversion = "v1"\n[global]\nthemeToggle = true\n`,
    "utf8",
  );
  return { dir, config };
}

test("生成 → 机器转译区 → 手写区保留 → check 幂等", () => {
  const { dir, config } = setupFixture();
  const target = join(dir, "lib/gen/x.dart");

  const first = runTranscribe({ config, root: dir });
  assert.equal(first.ok, true);
  assert.equal(existsSync(target), true);
  const firstContent = readFileSync(target, "utf8");
  assert.match(firstContent, /CAIJUE GENERATED START/);
  assert.match(firstContent, /const Map<String, Object\?> xPolicy/);

  // 二次生成：字节一致
  runTranscribe({ config, root: dir });
  assert.equal(readFileSync(target, "utf8"), firstContent);

  // 追加手写代码，再生成应保留
  appendFileSync(target, "\n// 人手写内容\n", "utf8");
  runTranscribe({ config, root: dir });
  const withManual = readFileSync(target, "utf8");
  assert.match(withManual, /人手写内容/);
  assert.match(withManual, /USER CODE/);

  // check 通过
  const checked = runTranscribe({ config, root: dir, check: true });
  assert.equal(checked.ok, true);

  // 篡改后 check 失败
  writeFileSync(target, "tampered", "utf8");
  const tampered = runTranscribe({ config, root: dir, check: true });
  assert.equal(tampered.ok, false);
  assert.ok(tampered.errors.length > 0);
});
