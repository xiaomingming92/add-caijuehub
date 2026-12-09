import type { FieldSpec } from "./types.ts";
import { LiteralSchema } from "./types.ts";
import { toLiteral } from "./toml-to-literal.ts";
import { dartFangyan } from "../renderers/dart.ts";

function getByPath(source: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (acc, key) =>
        acc !== null && typeof acc === "object" && !Array.isArray(acc)
          ? (acc as Record<string, unknown>)[key]
          : undefined,
      source,
    );
}

function setByPath(target: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split(".");
  let cursor: Record<string, unknown> = target;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    const next = cursor[key];
    if (next === null || typeof next !== "object" || Array.isArray(next)) {
      cursor[key] = {};
    }
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
}

function coerce(value: unknown, type: FieldSpec[3], section: string, key: string): unknown {
  if (value === undefined) {
    throw new Error(`数据真源缺 ${section}.${key}`);
  }
  switch (type) {
    case "num":
      return Number(value);
    case "bool":
      return Boolean(value);
    case "str":
      return String(value);
    case "arr":
    case "str_arr":
      if (!Array.isArray(value)) {
        throw new Error(`${section}.${key} 必须是数组`);
      }
      return type === "arr" ? value.map((v) => Number(v)) : value.map((v) => String(v));
  }
}

// 按字段表从数据真源取值，构建嵌套普通对象（section / dartField 都支持点路径）
export function buildDeclarativeObject(
  data: Record<string, unknown>,
  fields: FieldSpec[],
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const [dartField, section, key, type] of fields) {
    const sectionTable = getByPath(data, section) as Record<string, unknown> | undefined;
    const value = sectionTable?.[key];
    setByPath(output, dartField, coerce(value, type, section, key));
  }
  return output;
}

// 产 Dart 常量（复用 dart 方言的嵌套字面量渲染）
export function createDeclarativeConst(
  name: string,
  data: Record<string, unknown>,
  fields: FieldSpec[],
): string {
  return dartFangyan.renderData(
    name,
    LiteralSchema.parse(toLiteral(buildDeclarativeObject(data, fields))),
  );
}
