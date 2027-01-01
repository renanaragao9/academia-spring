import { globSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { Onboarding } from "@/features/onboarding/types/onboardingTypes";
import { canSeeOnboarding, onboardingSteps } from "@/features/onboarding/utils/onboardingSteps";

const ALL = ["configurations.create", "plan-types.update", "exercises.create", "students.create", "monthly-fees.create", "training-sheets.create"];
const empty: Onboarding = { finished: false, configuration: false, plans: false, exercises: false, students: false, fees: false, sheets: false };

const summary = (onboarding: Onboarding, permissions = ALL) => onboardingSteps(onboarding, permissions).map(({ key, isDone, isNext }) => [key, isDone, isNext]);

describe("onboardingSteps", () => {
  it("começa pelos dados da academia", () => {
    expect(summary(empty)).toEqual([
      ["configuration", false, true],
      ["plans", false, false],
      ["exercises", false, false],
      ["students", false, false],
      ["fees", false, false],
      ["sheets", false, false],
    ]);
  });

  it("risca o que foi feito e destaca o primeiro pendente", () => {
    expect(summary({ ...empty, configuration: true, exercises: true })).toEqual([
      ["configuration", true, false],
      ["plans", false, true],
      ["exercises", true, false],
      ["students", false, false],
      ["fees", false, false],
      ["sheets", false, false],
    ]);
  });

  it("mostra só os passos que a pessoa pode fazer", () => {
    expect(summary(empty, ["students.create", "exercises.create"])).toEqual([
      ["exercises", false, true],
      ["students", false, false],
    ]);
  });

  it("some depois de concluído", () => {
    expect(onboardingSteps({ ...empty, finished: true }, ALL)).toEqual([]);
  });

  it("só aponta para telas que existem", () => {
    const pages = new Set(globSync("src/app/app/**/page.tsx").map((file) => file.replace(/^src\/app/, "").replace(/\/page\.tsx$/, "")));

    expect(onboardingSteps(empty, ALL).filter(({ href }) => !pages.has(href))).toEqual([]);
  });
});

describe("canSeeOnboarding", () => {
  it("depende de ter academia e de editar as configurações", () => {
    expect(canSeeOnboarding(["configurations.view", "configurations.update"], true)).toBe(true);
    expect(canSeeOnboarding(["configurations.view", "configurations.update"], false)).toBe(false);
    expect(canSeeOnboarding(["configurations.view"], true)).toBe(false);
  });
});
