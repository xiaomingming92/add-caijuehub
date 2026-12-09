import type { Fangyan, Literal } from "../core/types.ts";

function tsString(value: string): string {
  return JSON.stringify(value);
}

function tsLiteral(value: Literal): string {
  switch (value.kind) {
    case "string":
      return tsString(value.value);
    case "int":
    case "float":
      return String(value.value);
    case "bool":
      return value.value ? "true" : "false";
    case "null":
      return "null";
    case "list":
      return `[${value.items.map(tsLiteral).join(", ")}]`;
    case "map":
      return `{ ${value.entries
        .map((e) => `${tsString(e.key)}: ${tsLiteral(e.value)}`)
        .join(", ")} }`;
    case "ref":
      return `{ "$ref": ${tsString(value.value)} }`;
    case "timeline":
      return `[ ${value.frames
        .map(
          (frame) =>
            `{ "time": ${frame.time}, "value": ${tsLiteral(frame.value)} }`,
        )
        .join(", ")} ]`;
  }
}

export const tsFangyan: Fangyan = {
  id: "ts",
  fileExtension: ".ts",
  supportsRegion: true,
  renderData(constName, value) {
    const name = constName ?? "caijueData";
    return `export const ${name} = ${tsLiteral(value)} as const;`;
  },
};
