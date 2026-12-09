import { test } from "node:test";
import assert from "node:assert/strict";

import { createDeclarativeConst } from "../src/core/factories.ts";
import { validateEntry } from "../src/core/reader.ts";

const base = {
  id: "app-x",
  type: "strategy",
  description: "示例",
  implementation: "lib/gen/x.dart",
  governance: [{ doc: "d", section: "s", key_point: "k" }],
  rules: "rules.toml",
  line_type: "data",
  target: "dart",
};

test("合法条目通过校验", () => {
  assert.doesNotThrow(() => validateEntry(base, "t"));
});

test("缺治理锚定报错", () => {
  assert.throws(
    () => validateEntry({ ...base, governance: [] }, "t"),
    /治理锚定/,
  );
});

test("治理锚定缺字段报错", () => {
  assert.throws(
    () =>
      validateEntry(
        { ...base, governance: [{ doc: "d", section: "s" }] },
        "t",
      ),
    /key_point/,
  );
});

test("未知字段报错", () => {
  assert.throws(() => validateEntry({ ...base, foo: 1 }, "t"), /未知字段/);
});

test("index_only 与 rules/line_type 互斥", () => {
  assert.throws(
    () => validateEntry({ ...base, index_only: true }, "t"),
    /互斥/,
  );
});

test("data 产线缺 target 报错", () => {
  const { target: _omit, ...rest } = base;
  void _omit;
  assert.throws(() => validateEntry(rest, "t"), /target/);
});

test("dart-const 声明式工厂按类型渲染", () => {
  const out = createDeclarativeConst(
    "xConfig",
    { orientation: { default: "portraitUp", routes: ["/a", "/b"] } },
    [
      ["default", "orientation", "default", "str"],
      ["routes", "orientation", "routes", "str_arr"],
    ],
  );
  assert.match(out, /'default': 'portraitUp'/);
  assert.match(out, /'routes': <Object\?>\['\/a', '\/b'\]/);
});

test("dart-const 支持嵌套（点路径源 + 点路径输出）", () => {
  const out = createDeclarativeConst(
    "nestedConfig",
    {
      global: { themeToggle: true },
      pages: { work: { taskCarousel: { autoPlaySeconds: 6, enableLoop: true } } },
    },
    [
      ["global.themeToggle", "global", "themeToggle", "bool"],
      ["pages.work.taskCarousel.autoPlaySeconds", "pages.work.taskCarousel", "autoPlaySeconds", "num"],
      ["pages.work.taskCarousel.enableLoop", "pages.work.taskCarousel", "enableLoop", "bool"],
    ],
  );
  assert.match(out, /'global': <String, Object\?>\{'themeToggle': true\}/);
  assert.match(
    out,
    /'pages': <String, Object\?>\{'work': <String, Object\?>\{'taskCarousel': <String, Object\?>\{'autoPlaySeconds': 6, 'enableLoop': true\}\}\}/,
  );
});

test("dart-const 缺 fields 报错", () => {
  assert.throws(
    () =>
      validateEntry(
        { ...base, line_type: "dart-const", export_name: "X" },
        "t",
      ),
    /dart-const/,
  );
});
