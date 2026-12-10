import type { AssessmentFormValues, AssessmentPayload, ItemFormValues, ItemWithId } from "@/features/assessment/types/assessmentTypes";
import { isIsoDate } from "@/lib/dates";
import { parseDecimal } from "@/lib/numbers";

export interface AssessmentFormErrors {
  studentId?: string;
  startDate?: string;
  endDate?: string;
  items?: string;
  itemRows: Record<string, { measurementTypeId?: string; value?: string }>;
}

function validateItem(item: ItemFormValues): { measurementTypeId?: string; value?: string } {
  const errors: { measurementTypeId?: string; value?: string } = {};
  if (!item.measurementTypeId) errors.measurementTypeId = "Escolha a medida.";

  const parsed = parseDecimal(item.value);
  if (parsed === null) errors.value = "Informe o valor.";
  else if (parsed >= 1_000_000) errors.value = "Valor acima do permitido.";

  return errors;
}

export function validateAssessment(values: AssessmentFormValues): AssessmentFormErrors {
  const errors: AssessmentFormErrors = { itemRows: {} };

  if (!values.studentId) errors.studentId = "Escolha o aluno.";
  if (values.startDate && !isIsoDate(values.startDate)) errors.startDate = "Data inválida.";
  if (values.endDate && !isIsoDate(values.endDate)) errors.endDate = "Data inválida.";
  else if (values.startDate && values.endDate && values.endDate < values.startDate) errors.endDate = "O fim não pode ser antes do início.";

  if (values.items.length === 0) errors.items = "Inclua ao menos uma medida.";
  for (const item of values.items) {
    const found = validateItem(item);
    if (Object.keys(found).length > 0) errors.itemRows[item.key] = found;
  }

  return errors;
}

export function hasErrors(errors: AssessmentFormErrors): boolean {
  return Boolean(errors.studentId || errors.startDate || errors.endDate || errors.items || Object.keys(errors.itemRows).length > 0);
}

export function toAssessmentPayload(values: AssessmentFormValues): AssessmentPayload {
  return {
    studentId: Number(values.studentId),
    name: values.name.trim() || null,
    startDate: values.startDate || null,
    endDate: values.endDate || null,
    observations: values.observations.trim() || null,
    isActive: values.isActive,
  };
}

export function toItemPayloads(values: AssessmentFormValues): ItemWithId[] {
  return values.items.map((item, index) => ({
    id: item.id,
    measurementTypeId: Number(item.measurementTypeId),
    value: parseDecimal(item.value) ?? 0,
    unit: item.unit.trim() || null,
    notes: item.notes.trim() || null,
    order: index + 1,
  }));
}
