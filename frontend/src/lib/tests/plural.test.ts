import { expect, it } from "vitest";

import { plural } from "@/lib/plural";

it("usa o singular só para um", () => {
  expect([0, 1, 2].map((count) => plural(count, "exercício"))).toEqual(["0 exercícios", "1 exercício", "2 exercícios"]);
});
