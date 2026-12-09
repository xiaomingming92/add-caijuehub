import { defineAdapters } from "../../../src/adapters/contract.ts";

export const generators = defineAdapters({
  "golden-policy": (rules) => {
    const golden = (rules.golden ?? {}) as Record<string, unknown>;
    return `const goldenPolicy = <String, Object?>{'enabled': ${String(
      golden.enabled,
    )}, 'intervalSeconds': ${String(golden.intervalSeconds)}};`;
  },
});
