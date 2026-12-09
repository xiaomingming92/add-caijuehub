import type { CustomGenerator, CustomGenerators } from "../core/types.ts";

export type { CustomGenerator, CustomGenerators };

// 适配器模块契约：模块需导出 generators: Record<id, (rules) => string>
export const ADAPTER_MODULE_CONTRACT = {
  schemaVersion: "caijuehub/adapter-contract/v1",
  exportName: "generators",
  generatorSignature: "(rules: Record<string, unknown>) => string",
} as const;

export function assertAdapterGenerators(
  value: unknown,
): asserts value is CustomGenerators {
  if (value === null || typeof value !== "object") {
    throw new Error("适配器模块必须导出 generators 对象");
  }
  for (const [id, generator] of Object.entries(value as Record<string, unknown>)) {
    if (typeof generator !== "function") {
      throw new Error(`适配器 generator 必须是函数: ${id}`);
    }
  }
}

// 供消费方声明适配器时获得类型约束与即时校验
export function defineAdapters<T extends CustomGenerators>(generators: T): T {
  assertAdapterGenerators(generators);
  return generators;
}
