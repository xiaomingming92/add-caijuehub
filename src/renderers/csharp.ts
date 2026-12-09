import type { Fangyan, Literal } from "../core/types.ts";

function csString(value: string): string {
  return JSON.stringify(value);
}

function csLiteral(value: Literal): string {
  switch (value.kind) {
    case "string":
      return csString(value.value);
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
      return `new object?[] { ${value.items.map(csLiteral).join(", ")} }`;
    case "map":
      return `new System.Collections.Generic.Dictionary<string, object?> { ${value.entries
        .map((e) => `[${csString(e.key)}] = ${csLiteral(e.value)}`)
        .join(", ")} }`;
    case "ref":
      return `new System.Collections.Generic.Dictionary<string, object?> { ["$ref"] = ${csString(
        value.value,
      )} }`;
    case "timeline":
      return `new object?[] { ${value.frames
        .map(
          (frame) =>
            `new System.Collections.Generic.Dictionary<string, object?> { ["time"] = ${
              frame.time
            }, ["value"] = ${csLiteral(frame.value)} }`,
        )
        .join(", ")} }`;
  }
}

function toPascalCase(name: string): string {
  const parts = name.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (parts.length === 0) {
    return "CaijueData";
  }
  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export const csharpFangyan: Fangyan = {
  id: "csharp",
  fileExtension: ".cs",
  supportsRegion: true,
  renderData(constName, value) {
    const className = toPascalCase(constName ?? "CaijueData");
    return `public static class ${className}\n{\n    public static readonly object Data = ${csLiteral(
      value,
    )};\n}`;
  },
};
