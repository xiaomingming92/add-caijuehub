import type { Fangyan } from "../core/types.ts";
import { literalToPlain } from "../core/toml-to-literal.ts";

export const jsonFangyan: Fangyan = {
  id: "json",
  fileExtension: ".json",
  supportsRegion: false,
  renderData(_constName, value) {
    return `${JSON.stringify(literalToPlain(value), null, 2)}\n`;
  },
};
