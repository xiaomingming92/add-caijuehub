import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type { CustomGenerators } from "../core/types.ts";
import { assertAdapterGenerators } from "./contract.ts";

// 动态加载消费方提供的业务适配器模块（导出 generators: Record<id, (rules)=>string>）
export async function loadAdapters(adapterPath: string): Promise<CustomGenerators> {
  const absPath = resolve(adapterPath);
  if (!existsSync(absPath)) {
    throw new Error(`适配器模块不存在: ${absPath}`);
  }
  const module = await import(pathToFileURL(absPath).href);
  const raw =
    module.generators ?? module.default?.generators ?? module.default ?? null;
  assertAdapterGenerators(raw);
  return raw;
}
