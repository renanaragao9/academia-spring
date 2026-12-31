import { MEASUREMENT_UNITS, NO_UNIT, type Assessment, type AssessmentDraft, type AssessmentFormValues, type FullAssessment, type ItemFormValues, type Option } from "@/features/assessment/types/assessmentTypes";
import { addDaysIso } from "@/lib/dates";
import { toDecimalInput } from "@/lib/numbers";

let counter = 0;

export function newItem(): ItemFormValues {
  counter += 1;
  return { key: `item-${counter}`, id: null, measurementTypeId: "", value: "", unit: "", notes: "" };
}

export const emptyAssessmentForm = (): AssessmentFormValues => ({ studentId: "", name: "", startDate: "", endDate: "", observations: "", isActive: true, items: [newItem()] });

export function unitChoices(current: string): { value: string; label: string }[] {
  const unit = current.trim();
  const isCustom = unit !== "" && !MEASUREMENT_UNITS.some((option) => option.value === unit);

  return [{ value: NO_UNIT, label: "Sem unidade" }, ...MEASUREMENT_UNITS, ...(isCustom ? [{ value: unit, label: unit }] : [])];
}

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

export function draftToForm(draft: AssessmentDraft): AssessmentFormValues {
  try {
    const saved = JSON.parse(draft.payload) as AssessmentFormValues;
    return { ...emptyAssessmentForm(), ...saved, items: saved.items.map((item) => ({ ...item, key: newItem().key })) };
  } catch {
    return emptyAssessmentForm();
  }
}

export function filterAssessments(assessments: readonly Assessment[], students: readonly Option[], search: string): Assessment[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...assessments];

  return assessments.filter((assessment) => (assessment.name ?? "").toLowerCase().includes(term) || optionName(students, assessment.studentId).toLowerCase().includes(term));
}

export type AssessmentStatFilter = "ativas" | "inativas" | "vencendo" | "vencidas" | "novas-mes" | "com-observacoes";

export const isAssessmentStatFilter = (value: string): value is AssessmentStatFilter => ["ativas", "inativas", "vencendo", "vencidas", "novas-mes", "com-observacoes"].includes(value);

export function matchesAssessmentStat(assessment: Assessment, filter: AssessmentStatFilter, today: string): boolean {
  switch (filter) {
    case "ativas":
      return assessment.isActive;
    case "inativas":
      return !assessment.isActive;
    case "vencendo":
      return assessment.isActive && assessment.endDate !== null && assessment.endDate >= today && assessment.endDate <= addDaysIso(today, 7);
    case "vencidas":
      return assessment.isActive && assessment.endDate !== null && assessment.endDate < today;
    case "novas-mes":
      return Boolean(assessment.startDate?.startsWith(today.slice(0, 7)));
    case "com-observacoes":
      return Boolean(assessment.observations?.trim());
  }
}

export interface AssessmentStats {
  total: number;
  active: number;
  inactive: number;
  expiringSoon: number;
  expired: number;
  newThisMonth: number;
  withNotes: number;
}

export function assessmentStats(assessments: readonly Assessment[], today: string): AssessmentStats {
  const count = (filter: AssessmentStatFilter) => assessments.filter((assessment) => matchesAssessmentStat(assessment, filter, today)).length;

  return { total: assessments.length, active: count("ativas"), inactive: count("inativas"), expiringSoon: count("vencendo"), expired: count("vencidas"), newThisMonth: count("novas-mes"), withNotes: count("com-observacoes") };
}
