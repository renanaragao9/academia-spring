import { describe, expect, it } from "vitest";

import { filterByName } from "@/lib/search";

describe("filterByName", () => {
  const students = [{ name: "João Pedro" }, { name: "Ana Beatriz" }];

  it("ignora acentos e maiúsculas", () => {
    expect(filterByName(students, " joao ")).toEqual([{ name: "João Pedro" }]);
    expect(filterByName(students, "")).toHaveLength(2);
  });
});
