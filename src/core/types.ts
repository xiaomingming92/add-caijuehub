import { z } from "zod";

// ── 中间数据树（语义节点）──
export interface TimelineFrame {
  time: number;
  value: Literal;
}

export type Literal =
  | { kind: "string"; value: string }
  | { kind: "int"; value: number }
  | { kind: "float"; value: number }
  | { kind: "bool"; value: boolean }
  | { kind: "null" }
  | { kind: "list"; items: Literal[] }
  | { kind: "map"; entries: { key: string; value: Literal }[] }
  | { kind: "ref"; value: string }
  | { kind: "timeline"; frames: TimelineFrame[] };

export const LiteralSchema = z.lazy(() =>
  z.union([
    z.object({ kind: z.literal("string"), value: z.string() }),
    z.object({ kind: z.literal("int"), value: z.number().int() }),
    z.object({ kind: z.literal("float"), value: z.number() }),
    z.object({ kind: z.literal("bool"), value: z.boolean() }),
    z.object({ kind: z.literal("null") }),
    z.object({ kind: z.literal("list"), items: z.array(LiteralSchema) }),
    z.object({
      kind: z.literal("map"),
      entries: z.array(z.object({ key: z.string(), value: LiteralSchema })),
    }),
    z.object({ kind: z.literal("ref"), value: z.string().min(1) }),
    z.object({
      kind: z.literal("timeline"),
      frames: z.array(z.object({ time: z.number(), value: LiteralSchema })),
    }),
  ]),
) as unknown as z.ZodType<Literal>;

// ── 方言 / 生成器 / 输入解析器（函数型能力，仍以 TS 接口表达）──
export interface Fangyan {
  readonly id: string;
  readonly fileExtension: string;
  readonly supportsRegion: boolean;
  renderData(constName: string | null, value: Literal): string;
}

export type CustomGenerator = (rules: Record<string, unknown>) => string;
export type CustomGenerators = Record<string, CustomGenerator>;

export interface SourceParser {
  readonly id: string;
  parse(text: string, context: { file: string }): Record<string, unknown>;
}
export type SourceParsers = Record<string, SourceParser>;

// ── 裁决条目结构（zod 单一真源，类型由 schema 推导）──
export const FieldSpecSchema = z.tuple([
  z.string(),
  z.string(),
  z.string(),
  z.enum(["num", "arr", "str_arr", "str", "bool"]),
]);
export type FieldSpec = z.infer<typeof FieldSpecSchema>;

export const GovernanceAnchorSchema = z.object({
  doc: z.string().min(1, "治理锚定缺 doc"),
  section: z.string().min(1, "治理锚定缺 section"),
  key_point: z.string().min(1, "治理锚定缺 key_point"),
});
export type GovernanceAnchor = z.infer<typeof GovernanceAnchorSchema>;

export const LineTypeSchema = z.enum(["data", "custom", "dart-const", "index-only"]);
export type LineType = z.infer<typeof LineTypeSchema>;

const CaijueEntryBase = z.object({
  id: z.string().min(1, "缺必填字段 id"),
  type: z.string().min(1, "缺必填字段 type"),
  description: z.string().min(1, "缺必填字段 description"),
  implementation: z.string().min(1, "缺必填字段 implementation"),
  governance: z.array(GovernanceAnchorSchema).min(1, "治理锚定不完整（governance 为空）"),
  rules: z.string().optional(),
  source: z.string().optional(),
  grammar: z.string().optional(),
  line_type: LineTypeSchema.optional(),
  target: z.string().optional(),
  export_name: z.string().optional(),
  fields: z.array(FieldSpecSchema).optional(),
  status: z.string().optional(),
  inputs: z.array(z.string()).optional(),
  outputs: z.array(z.string()).optional(),
  approval: z.string().optional(),
  index_only: z.boolean().optional(),
  note: z.string().optional(),
});

export const CAIJUE_ENTRY_KEYS = Object.keys(CaijueEntryBase.shape);

export const CaijueEntrySchema = CaijueEntryBase.refine(
  (v) =>
    !(
      (v.index_only === true || v.line_type === "index-only") &&
      (v.rules !== undefined || v.line_type !== undefined)
    ),
  { message: "index_only 与 rules/line_type 互斥" },
)
  .refine(
    (v) => {
      const indexOnly = v.index_only === true || v.line_type === "index-only";
      if (indexOnly) return true;
      return v.rules !== undefined && v.line_type !== undefined;
    },
    { message: "生成类条目缺 rules 或 line_type" },
  )
  .refine(
    (v) => {
      if (v.line_type !== "data") return true;
      return typeof v.target === "string" && v.target.length > 0;
    },
    { message: "data 产线需 target" },
  )
  .refine(
    (v) => {
      if (v.line_type !== "dart-const") return true;
      return (
        typeof v.export_name === "string" &&
        v.export_name.length > 0 &&
        Array.isArray(v.fields) &&
        v.fields.length > 0
      );
    },
    { message: "dart-const 需 export_name 与 fields" },
  );

export type CaijueEntry = z.infer<typeof CaijueEntryBase>;

export interface CaijueIndex {
  caijue: CaijueEntry[];
}
