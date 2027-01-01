export type OnboardingStepKey = "configuration" | "plans" | "exercises" | "students" | "fees" | "sheets";

export type Onboarding = { finished: boolean } & Record<OnboardingStepKey, boolean>;
