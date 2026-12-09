import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { loadAdapters } from "../src/adapters/load.ts";
import { runTranscribe } from "../src/core/engine.ts";

test("golden：custom 适配器产出与 expected.dart 逐字节一致", async () => {
  const fixtureDir = resolve("test/golden/adapters");
  const config = join(fixtureDir, "caijue.toml");
  const adapters = join(fixtureDir, "adapter.ts");
  const root = mkdtempSync(join(tmpdir(), "caijuehub-golden-"));

  try {
    const generators = await loadAdapters(adapters);
    const result = runTranscribe({ config, root, generators });
    assert.equal(result.ok, true);

    const actual = readFileSync(join(root, "out/golden.dart"), "utf8");
    const expected = readFileSync(join(fixtureDir, "expected.dart"), "utf8");
    assert.equal(actual, expected);
  } finally {
    // 生成映射写在 caijue.toml 同目录；测试后清理，避免污染 fixture
    rmSync(join(fixtureDir, "generated-mapping.json"), { force: true });
  }
});
