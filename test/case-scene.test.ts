import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { runTranscribe } from "../src/core/engine.ts";

test("案例规格体现 ADD 六件套与扩展点", () => {
  const spec = readFileSync(resolve("examples/case/SPEC.md"), "utf8");
  for (const piece of [
    "业务模型",
    "交互模型",
    "数据模型",
    "数据流",
    "控制函数",
    "策略裁决",
    "关键算法",
  ]) {
    assert.match(spec, new RegExp(piece));
  }
  assert.match(spec, /扩展点/);
  assert.match(spec, /Fangyan|方言/);
});

test("案例：同一 DSL 同时产出 Dart 与 Unity C#", () => {
  const caseDir = resolve("examples/case");
  const config = join(caseDir, "caijue.toml");
  const root = mkdtempSync(join(tmpdir(), "caijuehub-case-"));

  try {
    const result = runTranscribe({ config, root });
    assert.equal(result.ok, true);
    assert.equal(result.mapping.length, 2);

    const dart = readFileSync(join(root, "out/scene.dart"), "utf8");
    assert.match(
      dart,
      /'bg': <String, Object\?>\{'\$ref': 'res:\/\/bg\/forest\.png'\}/,
    );
    assert.match(dart, /'fade': <Object\?>\[<String, Object\?>\{'time': 0, 'value': 0\}/);

    const csharp = readFileSync(join(root, "out/SceneData.cs"), "utf8");
    assert.match(csharp, /public static class SceneData/);
    assert.match(csharp, /\["\$ref"\] = "res:\/\/bg\/forest\.png"/);
    assert.match(csharp, /\["time"\] = 0\b/);

    const checked = runTranscribe({ config, root, check: true });
    assert.equal(checked.ok, true);
  } finally {
    // 生成映射写在 caijue.toml 同目录；测试后清理，避免污染示例
    rmSync(join(caseDir, "generated-mapping.json"), { force: true });
  }
});
