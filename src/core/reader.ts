import { CAIJUE_ENTRY_KEYS, CaijueEntrySchema } from "./types.ts";
import type { CaijueEntry } from "./types.ts";

const ALLOWED = new Set(CAIJUE_ENTRY_KEYS);

// 条目结构校验：未知字段/治理锚定中文提示 + zod 结构校验
export function validateEntry(raw: unknown, label: string): CaijueEntry {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`${label}: 条目必须是表`);
  }
  const entry = raw as Record<string, unknown>;
  for (const key of Object.keys(entry)) {
    if (!ALLOWED.has(key)) {
      throw new Error(`${label}: 未知字段 ${key}`);
    }
  }
  const governance = entry.governance;
  if (Array.isArray(governance)) {
    for (const item of governance) {
      if (item !== null && typeof item === "object" && !Array.isArray(item)) {
        for (const k of ["doc", "section", "key_point"]) {
          const value = (item as Record<string, unknown>)[k];
          if (typeof value !== "string" || value.trim() === "") {
            throw new Error(`${label}: 治理锚定缺 ${k}`);
          }
        }
      }
    }
  }
  const result = CaijueEntrySchema.safeParse(raw);
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "条目校验失败";
    throw new Error(`${label}: ${message}`);
  }
  return result.data as CaijueEntry;
}
