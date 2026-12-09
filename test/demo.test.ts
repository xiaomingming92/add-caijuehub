import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

test("demo：一条命令输出 DSL → 产物 → 校验（宣讲即时反馈）", () => {
  const output = execFileSync(process.execPath, ["scripts/demo.mjs"], {
    cwd: resolve("."),
    encoding: "utf8",
    timeout: 60000,
  });
  assert.match(output, /输入：DSL 真源/);
  assert.match(output, /即时产物：Dart/);
  assert.match(output, /即时产物：Unity C#/);
  assert.match(output, /CAIJUE GENERATED START/);
  assert.match(output, /校验通过（幂等）/);
});
