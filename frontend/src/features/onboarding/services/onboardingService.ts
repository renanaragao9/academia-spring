import { api } from "@/lib/api/client";

export const onboardingService = {
  finish: () => api<null>("configurations/onboarding", { method: "PUT" }),
};
