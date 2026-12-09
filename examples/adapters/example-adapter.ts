// few-shot 示例适配器：消费方按需实现 id → generator，id 必须与 caijue.toml 条目 id 对齐。
import { defineAdapters } from "../../src/adapters/contract.ts";

export const generators = defineAdapters({
  // few-shot 1：一组布尔开关 → Dart 常量 map
  "feature-flags": (rules) => {
    const flags = (rules.featureFlags ?? {}) as Record<string, unknown>;
    const entries = Object.entries(flags)
      .map(([key, value]) => `'${key}': ${String(value)}`)
      .join(", ");
    return `const featureFlags = <String, Object?>{${entries}};`;
  },

  // few-shot 2：路由白名单数组 → Dart 列表
  "route-whitelist": (rules) => {
    const routes = (rules.routes ?? []) as string[];
    const items = routes.map((route) => `'${route}'`).join(", ");
    return `const routeWhitelist = <Object?>[${items}];`;
  },
});
