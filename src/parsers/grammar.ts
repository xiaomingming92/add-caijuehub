import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import peggy from "peggy";

import type { SourceParser } from "../core/types.ts";

interface CompiledParser {
  parse(input: string): unknown;
}

const cache = new Map<string, CompiledParser>();

// 核心内置 DSL 直译：读取消费方 grammar(.pegjs)，用 peggy 编译成 parser，直接解析 DSL 文本
export function loadDslParser(grammarPath: string): SourceParser {
  const absPath = resolve(grammarPath);
  const grammarSource = readFileSync(absPath, "utf8");
  const cacheKey = `${absPath}::${grammarSource}`;
  let compiled = cache.get(cacheKey);
  if (!compiled) {
    compiled = peggy.generate(grammarSource, {
      grammarSource: absPath,
    }) as CompiledParser;
    cache.set(cacheKey, compiled);
  }
  return {
    id: "dsl",
    parse(text) {
      const value = compiled.parse(text);
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("DSL 根结果必须是对象");
      }
      return value as Record<string, unknown>;
    },
  };
}
