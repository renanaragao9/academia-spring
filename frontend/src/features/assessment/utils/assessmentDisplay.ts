import type { Assessment, AssessmentFormValues, FullAssessment, ItemFormValues, Option } from "@/features/assessment/types/assessmentTypes";
import { toDecimalInput } from "@/lib/numbers";

let counter = 0;

export function newItem(): ItemFormValues {
  counter += 1;
  return { key: `item-${counter}`, id: null, measurementTypeId: "", value: "", unit: "", notes: "" };
}

export const emptyAssessmentForm = (): AssessmentFormValues => ({ studentId: "", name: "", startDate: "", endDate: "", observations: "", isActive: true, items: [newItem()] });

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function formatIsoDate(value: string | null): string {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export function assessmentToForm(full: FullAssessment): AssessmentFormValues {
  const { assessment, items } = full;

  return {
    studentId: String(assessment.studentId),
    name: assessment.name ?? "",
    startDate: assessment.startDate ?? "",
    endDate: assessment.endDate ?? "",
    observations: assessment.observations ?? "",
    isActive: assessment.isActive,
    items: items.length
      ? [...items]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((item) => ({ ...newItem(), id: item.id, measurementTypeId: String(item.measurementTypeId), value: toDecimalInput(item.value), unit: item.unit ?? "", notes: item.notes ?? "" }))
      : [newItem()],
  };
}

export function filterAssessments(assessments: readonly Assessment[], students: readonly Option[], search: string): Assessment[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...assessments];

  return assessments.filter((assessment) => (assessment.name ?? "").toLowerCase().includes(term) || optionName(students, assessment.studentId).toLowerCase().includes(term));
}
