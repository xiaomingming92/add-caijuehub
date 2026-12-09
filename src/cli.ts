#!/usr/bin/env node
import { loadAdapters } from "./adapters/load.ts";
import { runTranscribe } from "./core/engine.ts";
import { loadParsers } from "./parsers/load.ts";

interface CliArgs {
  command?: string;
  config?: string;
  root?: string;
  adapters?: string;
  parser?: string;
  check?: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args = [...argv];
  const out: CliArgs = { command: args.shift() };
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === "--config") {
      out.config = args[(i += 1)];
    } else if (token === "--root") {
      out.root = args[(i += 1)];
    } else if (token === "--adapters") {
      out.adapters = args[(i += 1)];
    } else if (token === "--parser") {
      out.parser = args[(i += 1)];
    } else if (token === "--check") {
      out.check = true;
    }
  }
  return out;
}

const usage =
  "用法: add-caijuehub <generate|check> --config <caijue.toml> --root <项目根> [--adapters <适配器模块.ts>] [--parser <解析器模块.ts>]";

const args = parseArgs(process.argv.slice(2));
if (!args.command || !["generate", "check"].includes(args.command) || !args.config) {
  console.error(usage);
  process.exit(2);
}

try {
  const generators = args.adapters ? await loadAdapters(args.adapters) : undefined;
  const parsers = args.parser ? await loadParsers(args.parser) : undefined;
  const result = runTranscribe({
    config: args.config,
    root: args.root ?? ".",
    check: args.command === "check" || args.check === true,
    generators,
    parsers,
  });
  for (const item of result.mapping) {
    console.log(`生成 ${item.artifact}（${item.generator}）${item.hash}`);
  }
  if (!result.ok) {
    for (const message of result.errors) {
      console.error(`错误: ${message}`);
    }
    process.exit(1);
  }
  if (args.command === "check") {
    console.log("校验通过");
  }
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
