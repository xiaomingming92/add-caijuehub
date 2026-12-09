// 术语反查：自造术语不得使用英文标识（见 docs/TERMINOLOGY.md）
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url);
const SCAN_DIRS = ["src", "test"];
const EXT = new Set([".ts", ".mjs", ".js"]);

// 自造术语禁用的英文标识（应为拼音）
const BANNED = [/\bDialect\b/, /\bgetDialect\b/, /\blistDialects\b/];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (name === "node_modules") continue;
      yield* walk(full);
    } else if (EXT.has(name.slice(name.lastIndexOf(".")))) {
      yield full;
    }
  }
}

let violations = 0;
for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT.pathname, dir))) {
    const text = readFileSync(file, "utf8");
    for (const pattern of BANNED) {
      if (pattern.test(text)) {
        console.error(`术语违规：${file} 命中 ${pattern}`);
        violations += 1;
      }
    }
  }
}

if (violations > 0) {
  console.error(`术语反查失败：${violations} 处（见 docs/TERMINOLOGY.md）`);
  process.exit(1);
}
console.log("术语反查通过：无违规（自造术语均为拼音，豁免项见 docs/TERMINOLOGY.md）");
