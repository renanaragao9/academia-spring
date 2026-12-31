import { expect, it } from "vitest";

import { normalizeHex } from "@/lib/color";

it("padroniza cores e recusa valores inválidos", () => {
  expect(["#EA7A2B", " ea7a2b ", "#f0a"].map(normalizeHex)).toEqual(["#ea7a2b", "#ea7a2b", "#ff00aa"]);
  expect(["", "laranja", "#12", "#12345g"].map(normalizeHex)).toEqual([null, null, null, null]);
});
