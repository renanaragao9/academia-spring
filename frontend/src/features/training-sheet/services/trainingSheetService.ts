import type { DivisionPayload, ExercisePayload, FullTrainingSheet, SheetDraft, SheetTemplate, SheetPayload, TrainingSheetFormValues } from "@/features/training-sheet/types/trainingSheetTypes";
import { api } from "@/lib/api/client";

const withoutId = ({ id, ...rest }: ExercisePayload) => {
  void id;
  return rest;
};

const draftBody = (values: TrainingSheetFormValues) => ({ name: values.name.trim() || null, studentId: values.studentId ? Number(values.studentId) : null, payload: JSON.stringify(values) });

export const trainingSheetService = {
  saveDraft: (values: TrainingSheetFormValues, id: number | null) =>
    id === null ? api<SheetDraft>("training-sheets/drafts", { method: "POST", json: draftBody(values) }) : api<SheetDraft>(`training-sheets/drafts/${id}`, { method: "PUT", json: draftBody(values) }),

  removeDraft: (id: number) => api<null>(`training-sheets/drafts/${id}`, { method: "DELETE" }),

  templates: () => api<SheetTemplate[]>("training-sheets/templates"),

  saveTemplate: (name: string, payload: string) => api<SheetTemplate>("training-sheets/templates", { method: "POST", json: { name, payload } }),

  updateTemplate: (id: number, name: string, payload: string) => api<SheetTemplate>(`training-sheets/templates/${id}`, { method: "PUT", json: { name, payload } }),

  removeTemplate: (id: number) => api<null>(`training-sheets/templates/${id}`, { method: "DELETE" }),

  full: (id: number) => api<FullTrainingSheet>(`training-sheets/${id}/full`),

  store: (header: SheetPayload, divisions: DivisionPayload[]) =>
    api<FullTrainingSheet>("training-sheets/full", {
      method: "POST",
      json: { ...header, divisions: divisions.map((division) => ({ order: division.order, trainingDivisionId: division.trainingDivisionId, exercises: division.exercises.map(withoutId) })) },
    }),

  update: (id: number, header: SheetPayload, divisions: DivisionPayload[]) =>
    api<FullTrainingSheet>(`training-sheets/${id}/full`, { method: "PUT", json: { ...header, divisions } }),

  remove: (id: number) => api<null>(`training-sheets/${id}`, { method: "DELETE" }),
};
