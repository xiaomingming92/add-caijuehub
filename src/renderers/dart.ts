import type { Fangyan, Literal } from "../core/types.ts";

function escapeString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n");
}

function renderLiteral(value: Literal): string {
  switch (value.kind) {
    case "string":
      return `'${escapeString(value.value)}'`;
    case "int":
      return String(value.value);
    case "float":
      return Number.isInteger(value.value)
        ? `${value.value}.0`
        : String(value.value);
    case "bool":
      return value.value ? "true" : "false";
    case "null":
      return "null";
    case "list":
      return `<Object?>[${value.items.map(renderLiteral).join(", ")}]`;
    case "map":
      return `<String, Object?>{${value.entries
        .map((e) => `'${escapeString(e.key)}': ${renderLiteral(e.value)}`)
        .join(", ")}}`;
    case "ref":
      return `<String, Object?>{'$ref': '${escapeString(value.value)}'}`;
    case "timeline":
      return `<Object?>[${value.frames
        .map(
          (frame) =>
            `<String, Object?>{'time': ${frame.time}, 'value': ${renderLiteral(
              frame.value,
            )}}`,
        )
        .join(", ")}]`;
  }
}

export const dartFangyan: Fangyan = {
  id: "dart",
  fileExtension: ".dart",
  supportsRegion: true,
  renderData(constName, value) {
    const name = constName ?? "caijueData";
    return `const Map<String, Object?> ${name} = ${renderLiteral(value)};`;
  },
};
