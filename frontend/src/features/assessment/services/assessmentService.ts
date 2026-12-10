import type { AssessmentPayload, FullAssessment, ItemWithId } from "@/features/assessment/types/assessmentTypes";
import { api } from "@/lib/api/client";

export const assessmentService = {
  full: (id: number) => api<FullAssessment>(`assessments/${id}/full`),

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
