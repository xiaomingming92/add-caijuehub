import { test } from "node:test";
import assert from "node:assert/strict";

import { toLiteral } from "../src/core/toml-to-literal.ts";
import { dartFangyan } from "../src/renderers/dart.ts";
import { jsonFangyan } from "../src/renderers/json.ts";
import { tsFangyan } from "../src/renderers/ts.ts";

test("dart 方言渲染 map/标量/列表", () => {
  const literal = toLiteral({
    a: 1,
    b: true,
    c: ["x", "y"],
    d: { e: 2.5 },
  });
  const out = dartFangyan.renderData("X", literal);
  assert.match(out, /const Map<String, Object\?> X = <String, Object\?>\{/);
  assert.match(out, /'a': 1/);
  assert.match(out, /'b': true/);
  assert.match(out, /'c': <Object\?>\[/);
  assert.match(out, /'d': <String, Object\?>\{'e': 2.5\}/);
});

test("ts 方言渲染为 TS 常量（含 ref/timeline 标记）", () => {
  const out = tsFangyan.renderData(
    "tsPolicy",
    toLiteral({
      sprite: { $ref: "res://hero.png" },
      fade: { $timeline: [{ time: 0, value: 0 }, { time: 1, value: 1 }] },
    }),
  );
  assert.match(out, /export const tsPolicy = \{/);
  assert.match(out, /"sprite": \{ "\$ref": "res:\/\/hero\.png" \}/);
  assert.match(out, /"fade": \[ \{ "time": 0, "value": 0 \}/);
  assert.match(out, / as const;$/);
});

test("json 方言渲染为可解析 JSON 且无区段注释", () => {
  const literal = toLiteral({ a: 1, b: [true, null] });
  const out = jsonFangyan.renderData(null, literal);
  assert.deepEqual(JSON.parse(out), { a: 1, b: [true, null] });
  assert.equal(out.includes("CAIJUE GENERATED"), false);
});
