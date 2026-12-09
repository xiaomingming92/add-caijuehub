// caijuehub 宣讲用即时反馈示例：一条命令展示 DSL → 产物 → 校验（活样例）
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { runTranscribe } from "../src/core/engine.ts";

const root = resolve(import.meta.dirname, "..");
const caseDir = join(root, "examples/case");
const config = join(caseDir, "caijue.toml");
const output = mkdtempSync(join(tmpdir(), "caijuehub-demo-"));
let exitCode = 0;

try {
  console.log("=== 输入：DSL 真源（examples/case/scene.rules）===");
  console.log(readFileSync(join(caseDir, "scene.rules"), "utf8").trim());

  const result = runTranscribe({ config, root: output });
  if (!result.ok) {
    console.error(result.errors.join("\n"));
    exitCode = 1;
  } else {
    console.log("\n=== 即时产物：Dart ===");
    console.log(readFileSync(join(output, "out/scene.dart"), "utf8").trim());
    console.log("\n=== 即时产物：Unity C# ===");
    console.log(readFileSync(join(output, "out/SceneData.cs"), "utf8").trim());

    const checked = runTranscribe({ config, root: output, check: true });
    console.log(`\n=== 校验 === ${checked.ok ? "校验通过（幂等）" : "失败"}`);
    if (!checked.ok) {
      exitCode = 1;
    }
  }
} finally {
  rmSync(join(caseDir, "generated-mapping.json"), { force: true });
  rmSync(output, { recursive: true, force: true });
}

process.exit(exitCode);
