import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { toLiteral } from "../src/core/toml-to-literal.ts";
import { runTranscribe } from "../src/core/engine.ts";
import { csharpFangyan } from "../src/renderers/csharp.ts";
import { dartFangyan } from "../src/renderers/dart.ts";

test("IR：资源引用与时间线标签解析", () => {
  const literal = toLiteral({
    sprite: { $ref: "res://sprites/hero.png" },
    fade: {
      $timeline: [
        { time: 0, value: 0.0 },
        { time: 0.5, value: 1.0 },
      ],
    },
  });
  assert.equal(literal.kind, "map");
  const sprite = literal.entries.find((e) => e.key === "sprite")?.value;
  assert.deepEqual(sprite, { kind: "ref", value: "res://sprites/hero.png" });
  const fade = literal.entries.find((e) => e.key === "fade")?.value;
  assert.equal(fade?.kind, "timeline");
});

test("IR：时间线 time 必须严格递增", () => {
  assert.throws(
    () =>
      toLiteral({
        $timeline: [
          { time: 1, value: 1 },
          { time: 1, value: 2 },
        ],
      }),
    /严格递增/,
  );
});

test("IR：资源引用不能为空", () => {
  assert.throws(() => toLiteral({ $ref: " " }), /非空/);
});

test("dart 方言渲染 ref / timeline 标记", () => {
  const out = dartFangyan.renderData(
    "x",
    toLiteral({
      sprite: { $ref: "res://a.png" },
      fade: { $timeline: [{ time: 0, value: 0 }, { time: 1000, value: 1 }] },
    }),
  );
  assert.match(out, /'\$ref': 'res:\/\/a\.png'/);
  assert.match(out, /<Object\?>\[<String, Object\?>\{'time': 0, 'value': 0\}/);
});

test("Unity C# 方言渲染（类 + 字典 + ref/timeline）", () => {
  const out = csharpFangyan.renderData(
    "unityPolicy",
    toLiteral({
      sprite: { $ref: "res://sprites/hero.png" },
      fade: { $timeline: [{ time: 0, value: 0.0 }, { time: 0.5, value: 1.0 }] },
    }),
  );
  assert.match(out, /public static class UnityPolicy/);
  assert.match(out, /new System\.Collections\.Generic\.Dictionary<string, object\?>/);
  assert.match(out, /\["\$ref"\] = "res:\/\/sprites\/hero\.png"/);
  assert.match(out, /\["time"\] = 0\b/);
});

test("引擎端到端：target=csharp + ref/timeline 生成并 check", () => {
  const dir = mkdtempSync(join(tmpdir(), "caijuehub-cs-"));
  mkdirSync(join(dir, "src/caijuehub"), { recursive: true });
  writeFileSync(
    join(dir, "src/caijuehub/rules.toml"),
    `[visual]\nsprite = { "$ref" = "res://sprites/hero.png" }\nfade = { "$timeline" = [ { time = 0, value = 0.0 }, { time = 0.5, value = 1.0 } ] }\n`,
    "utf8",
  );
  const config = join(dir, "src/caijuehub/caijue.toml");
  writeFileSync(
    config,
    `[[caijue]]
id = "unity-policy"
type = "strategy"
description = "Unity 策略（资源引用 + 时间线）"
governance = [{ doc = "d", section = "s", key_point = "k" }]
rules = "rules.toml"
line_type = "data"
target = "csharp"
export_name = "unityPolicy"
implementation = "out/UnityPolicy.cs"
`,
    "utf8",
  );

  const result = runTranscribe({ config, root: dir });
  assert.equal(result.ok, true);
  const out = readFileSync(join(dir, "out/UnityPolicy.cs"), "utf8");
  assert.match(out, /public static class UnityPolicy/);
  assert.match(out, /\["\$ref"\] = "res:\/\/sprites\/hero\.png"/);

  const checked = runTranscribe({ config, root: dir, check: true });
  assert.equal(checked.ok, true);
});
