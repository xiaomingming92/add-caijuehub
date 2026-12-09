import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type { SourceParser, SourceParsers } from "../core/types.ts";

// 动态加载消费方自定义输入解析器模块（导出 parsers 映射，或单个 parser）
export async function loadParsers(parserPath: string): Promise<SourceParsers> {
  const absPath = resolve(parserPath);
  if (!existsSync(absPath)) {
    throw new Error(`解析器模块不存在: ${absPath}`);
  }
  const module = await import(pathToFileURL(absPath).href);
  const raw =
    module.parsers ??
    (module.parser ? { [module.parser.id ?? "custom"]: module.parser } : null);
  if (raw === null || typeof raw !== "object") {
    throw new Error(`解析器模块需导出 parsers 映射或 parser 单例: ${absPath}`);
  }
  for (const [id, parser] of Object.entries(raw as Record<string, unknown>)) {
    const candidate = parser as SourceParser;
    if (!candidate || typeof candidate.parse !== "function") {
      throw new Error(`解析器 ${id} 需提供 parse 函数`);
    }
    if (!candidate.id) {
      (candidate as { id: string }).id = id;
    }
  }
  return raw as SourceParsers;
}
