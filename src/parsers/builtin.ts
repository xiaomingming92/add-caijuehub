import { parse as parseToml } from "smol-toml";

import type { SourceParser, SourceParsers } from "../core/types.ts";

const tomlParser: SourceParser = {
  id: "toml",
  parse(text) {
    const value = parseToml(text) as unknown;
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("TOML 数据源根必须是对象");
    }
    return value as Record<string, unknown>;
  },
};

const jsonParser: SourceParser = {
  id: "json",
  parse(text) {
    const value = JSON.parse(text) as unknown;
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("JSON 数据源根必须是对象");
    }
    return value as Record<string, unknown>;
  },
};

export const builtinParsers: SourceParsers = {
  toml: tomlParser,
  json: jsonParser,
};
