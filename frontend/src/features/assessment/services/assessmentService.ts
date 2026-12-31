import type { AssessmentDraft, AssessmentFormValues, AssessmentPayload, FullAssessment, ItemWithId } from "@/features/assessment/types/assessmentTypes";
import { api } from "@/lib/api/client";

const draftBody = (values: AssessmentFormValues) => ({ name: values.name.trim() || null, studentId: values.studentId ? Number(values.studentId) : null, payload: JSON.stringify(values) });

export const assessmentService = {
  saveDraft: (values: AssessmentFormValues, id: number | null) =>
    id === null ? api<AssessmentDraft>("assessments/drafts", { method: "POST", json: draftBody(values) }) : api<AssessmentDraft>(`assessments/drafts/${id}`, { method: "PUT", json: draftBody(values) }),

  removeDraft: (id: number) => api<null>(`assessments/drafts/${id}`, { method: "DELETE" }),

  store: (header: AssessmentPayload, items: ItemWithId[]) =>
    api<FullAssessment>("assessments/full", { method: "POST", json: { ...header, items: items.map(({ id, ...item }) => { void id; return item; }) } }),

  async update(id: number, header: AssessmentPayload, items: ItemWithId[], previousItemIds: number[]): Promise<void> {
    await api(`assessments/${id}`, { method: "PUT", json: header });

    const keptIds = items.flatMap((item) => (item.id === null ? [] : [item.id]));
    for (const removedId of previousItemIds.filter((itemId) => !keptIds.includes(itemId))) {
      await api(`assessment-items/${removedId}`, { method: "DELETE" });
    }

    for (const { id: itemId, ...item } of items) {
      const body = { ...item, assessmentId: id };
      if (itemId === null) await api("assessment-items", { method: "POST", json: body });
      else await api(`assessment-items/${itemId}`, { method: "PUT", json: body });
    }
  },

  remove: (id: number) => api<null>(`assessments/${id}`, { method: "DELETE" }),
};
