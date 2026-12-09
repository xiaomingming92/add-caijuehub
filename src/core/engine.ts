import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { parse } from "smol-toml";

import type {
  CaijueEntry,
  CaijueIndex,
  CustomGenerators,
  SourceParsers,
} from "./types.ts";
import { toLiteral } from "./toml-to-literal.ts";
import { createDeclarativeConst } from "./factories.ts";
import { validateEntry } from "./reader.ts";
import { getFangyan } from "../renderers/registry.ts";
import { LiteralSchema } from "./types.ts";
import { builtinParsers } from "../parsers/builtin.ts";
import { loadDslParser } from "../parsers/grammar.ts";
import {
  GENERATED_END,
  GENERATED_START,
  HEADER,
  USER_CODE_END,
  USER_CODE_START,
} from "./constants.ts";

export interface TranscribeOptions {
  config: string;
  root: string;
  check?: boolean;
  generators?: CustomGenerators;
  parsers?: SourceParsers;
}

export interface MappingEntry {
  source: string;
  generator: string;
  artifact: string;
  hash: string;
}

export interface TranscribeResult {
  ok: boolean;
  mapping: MappingEntry[];
  errors: string[];
}

function wrapUserCode(code: string): string {
  return `${USER_CODE_START}\n${code.trim()}\n${USER_CODE_END}\n`;
}

// 保留 GENERATED_END 之后的手写区；无标记则整体当作手写区
function readUserCode(existing: string): string {
  const endIndex = existing.indexOf(GENERATED_END);
  if (endIndex === -1) {
    return existing.trim() ? wrapUserCode(existing) : "";
  }
  const after = existing.slice(endIndex + GENERATED_END.length);
  const startIndex = after.indexOf(USER_CODE_START);
  if (startIndex === -1) {
    return after.trim() ? wrapUserCode(after) : "";
  }
  return after.slice(startIndex);
}

function atomicWrite(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, content, "utf8");
  renameSync(tmp, path);
}

export function runTranscribe(opts: TranscribeOptions): TranscribeResult {
  const configPath = resolve(opts.config);
  if (!existsSync(configPath)) {
    throw new Error(`配置文件不存在: ${configPath}`);
  }
  const baseDir = dirname(configPath);
  const root = resolve(opts.root ?? join(baseDir, ".."));
  const index = parse(readFileSync(configPath, "utf8")) as unknown as CaijueIndex;
  if (!index || !Array.isArray(index.caijue)) {
    throw new Error("caijue.toml 缺 [[caijue]] 列表");
  }

  const mapping: MappingEntry[] = [];
  const errors: string[] = [];
  let ok = true;

  for (let i = 0; i < index.caijue.length; i += 1) {
    const label = `caijue[${i}]`;
    let entry: CaijueEntry;
    try {
      entry = validateEntry(index.caijue[i], label);
    } catch (error) {
      errors.push((error as Error).message);
      ok = false;
      continue;
    }

    if (entry.index_only === true || entry.line_type === "index-only") {
      continue;
    }

    const rulesPath = entry.rules ? join(baseDir, entry.rules) : "";
    if (!entry.rules || !existsSync(rulesPath)) {
      errors.push(`${entry.id}: rules 文件不存在 ${rulesPath}`);
      ok = false;
      continue;
    }
    const rulesText = readFileSync(rulesPath, "utf8");
    const sourceId =
      entry.source ?? (entry.rules?.endsWith(".json") ? "json" : "toml");
    let rulesData: Record<string, unknown>;
    try {
      if (sourceId === "dsl") {
        if (!entry.grammar) {
          errors.push(`${entry.id}: dsl 数据源需 grammar`);
          ok = false;
          continue;
        }
        rulesData = loadDslParser(join(baseDir, entry.grammar)).parse(rulesText, {
          file: rulesPath,
        });
      } else {
        const parser = opts.parsers?.[sourceId] ?? builtinParsers[sourceId];
        if (!parser) {
          errors.push(`${entry.id}: 未知数据解析器 ${sourceId}`);
          ok = false;
          continue;
        }
        rulesData = parser.parse(rulesText, { file: rulesPath });
      }
    } catch (error) {
      errors.push(`${entry.id}: 数据源解析失败 ${(error as Error).message}`);
      ok = false;
      continue;
    }

    const dialect = getFangyan(entry.target ?? "dart");
    const implPath = entry.implementation.split("::")[0];
    const outPath = resolve(root, implPath);

    let body: string;
    if (entry.line_type === "custom") {
      const generator = opts.generators?.[entry.id];
      if (!generator) {
        errors.push(`${entry.id}: custom 未注册生成器`);
        ok = false;
        continue;
      }
      body = generator(rulesData);
    } else if (entry.line_type === "dart-const") {
      body = createDeclarativeConst(
        entry.export_name ?? "caijueConst",
        rulesData,
        entry.fields ?? [],
      );
    } else {
      body = dialect.renderData(
        entry.export_name ?? null,
        LiteralSchema.parse(toLiteral(rulesData)),
      );
    }

    const content = dialect.supportsRegion
      ? `${HEADER}${GENERATED_START}\n${body}\n${GENERATED_END}\n${readUserCode(
          existsSync(outPath) ? readFileSync(outPath, "utf8") : "",
        )}`
      : body;

    const hash = createHash("sha256").update(content).digest("hex");
    mapping.push({
      source: entry.rules,
      generator: entry.id,
      artifact: implPath,
      hash,
    });

    if (opts.check) {
      if (!existsSync(outPath) || readFileSync(outPath, "utf8") !== content) {
        errors.push(`${entry.id}: 产物不一致 ${implPath}`);
        ok = false;
      }
    } else {
      atomicWrite(outPath, content);
    }
  }

  if (!opts.check) {
    const mappingPath = join(baseDir, "generated-mapping.json");
    atomicWrite(
      mappingPath,
      `${JSON.stringify(
        { schemaVersion: "caijue-mapping/v1", entries: mapping },
        null,
        2,
      )}\n`,
    );
  }

  return { ok, mapping, errors };
}
