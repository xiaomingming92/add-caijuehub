import type { Fangyan } from "../core/types.ts";
import { csharpFangyan } from "./csharp.ts";
import { dartFangyan } from "./dart.ts";
import { jsonFangyan } from "./json.ts";
import { tsFangyan } from "./ts.ts";

const FANGYAN: Record<string, Fangyan> = {
  dart: dartFangyan,
  json: jsonFangyan,
  csharp: csharpFangyan,
  ts: tsFangyan,
};

export function getFangyan(target: string): Fangyan {
  const dialect = FANGYAN[target];
  if (!dialect) {
    throw new Error(`未知方言: ${target}`);
  }
  return dialect;
}

export function listFangyan(): string[] {
  return Object.keys(FANGYAN);
}
