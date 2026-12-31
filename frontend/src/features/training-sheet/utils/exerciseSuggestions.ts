import type { ExerciseFormValues } from "@/features/training-sheet/types/trainingSheetTypes";

export const SUGGESTED = { series: "3", repetitions: "10-12", load: "20", restSeconds: "60" } as const;

export type SuggestedField = keyof typeof SUGGESTED;

const FIELDS = Object.keys(SUGGESTED) as SuggestedField[];

export function missingSuggestions(exercise: ExerciseFormValues): Partial<ExerciseFormValues> {
  return Object.fromEntries(FIELDS.filter((field) => !exercise[field].trim()).map((field) => [field, SUGGESTED[field]]));
}
