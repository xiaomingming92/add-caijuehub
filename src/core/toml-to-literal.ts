import type { Literal } from "./types.ts";

// 解析后的 TOML 对象 → 语言中立中间数据树
export function toLiteral(value: unknown): Literal {
  if (value === null || value === undefined) {
    return { kind: "null" };
  }
  if (typeof value === "string") {
    return { kind: "string", value };
  }
  if (typeof value === "boolean") {
    return { kind: "bool", value };
  }
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { kind: "int", value }
      : { kind: "float", value };
  }
  if (Array.isArray(value)) {
    return { kind: "list", items: value.map(toLiteral) };
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record);
    // 资源引用标签：{ $ref = "res://..." }
    if (keys.length === 1 && keys[0] === "$ref") {
      const ref = record.$ref;
      if (typeof ref !== "string" || ref.trim() === "") {
        throw new Error("资源引用 $ref 必须是非空字符串");
      }
      return { kind: "ref", value: ref };
    }
    // 时间线标签：{ $timeline = [ { time = 0, value = ... }, ... ] }
    if (keys.length === 1 && keys[0] === "$timeline") {
      const rawFrames = record.$timeline;
      if (!Array.isArray(rawFrames) || rawFrames.length === 0) {
        throw new Error("时间线 $timeline 必须是非空数组");
      }
      let previous = Number.NEGATIVE_INFINITY;
      const frames = rawFrames.map((frame, index) => {
        if (frame === null || typeof frame !== "object" || Array.isArray(frame)) {
          throw new Error(`时间线第 ${index} 帧必须是对象`);
        }
        const f = frame as Record<string, unknown>;
        if (typeof f.time !== "number" || !Number.isFinite(f.time)) {
          throw new Error(`时间线第 ${index} 帧 time 必须是数字`);
        }
        if (f.time <= previous) {
          throw new Error("时间线各帧 time 必须严格递增");
        }
        previous = f.time;
        return { time: f.time, value: toLiteral(f.value) };
      });
      return { kind: "timeline", frames };
    }
    return {
      kind: "map",
      entries: Object.entries(record).map(([key, v]) => ({
        key,
        value: toLiteral(v),
      })),
    };
  }
  throw new Error(`不支持的 TOML 取值类型: ${typeof value}`);
}

// 中间数据树 → 普通 JS 值（供 json 方言使用）
export function literalToPlain(value: Literal): unknown {
  switch (value.kind) {
    case "string":
    case "int":
    case "float":
    case "bool":
      return value.value;
    case "null":
      return null;
    case "list":
      return value.items.map(literalToPlain);
    case "map": {
      const out: Record<string, unknown> = {};
      for (const entry of value.entries) {
        out[entry.key] = literalToPlain(entry.value);
      }
      return out;
    }
    case "ref":
      return { $ref: value.value };
    case "timeline":
      return {
        $timeline: value.frames.map((frame) => ({
          time: frame.time,
          value: literalToPlain(frame.value),
        })),
      };
  }
}
