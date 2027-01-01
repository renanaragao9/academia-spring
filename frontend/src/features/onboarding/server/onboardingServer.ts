import "server-only";

import type { Onboarding } from "@/features/onboarding/types/onboardingTypes";
import { canSeeOnboarding, onboardingSteps, type OnboardingStep } from "@/features/onboarding/utils/onboardingSteps";
import { apiServer } from "@/lib/api/server";

export async function getOnboardingSteps(permissions: readonly string[], hasCompany: boolean): Promise<OnboardingStep[]> {
  if (!canSeeOnboarding(permissions, hasCompany)) return [];

  return onboardingSteps(await apiServer<Onboarding>("configurations/onboarding"), permissions);
}
