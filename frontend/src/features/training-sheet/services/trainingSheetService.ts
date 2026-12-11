import type { DivisionPayload, ExercisePayload, FullTrainingSheet, SheetDraft, SheetPayload, TrainingSheetFormValues } from "@/features/training-sheet/types/trainingSheetTypes";
import { api } from "@/lib/api/client";

const withoutId = ({ id, ...rest }: ExercisePayload) => {
  void id;
  return rest;
};

interface Created {
  id: number;
}

const draftBody = (values: TrainingSheetFormValues) => ({ name: values.name.trim() || null, studentId: values.studentId ? Number(values.studentId) : null, payload: JSON.stringify(values) });

export const trainingSheetService = {
  saveDraft: (values: TrainingSheetFormValues, id: number | null) =>
    id === null ? api<SheetDraft>("training-sheets/drafts", { method: "POST", json: draftBody(values) }) : api<SheetDraft>(`training-sheets/drafts/${id}`, { method: "PUT", json: draftBody(values) }),

  removeDraft: (id: number) => api<null>(`training-sheets/drafts/${id}`, { method: "DELETE" }),

  full: (id: number) => api<FullTrainingSheet>(`training-sheets/${id}/full`),

  store: (header: SheetPayload, divisions: DivisionPayload[]) =>
    api<FullTrainingSheet>("training-sheets/full", {
      method: "POST",
      json: { ...header, divisions: divisions.map((division) => ({ order: division.order, trainingDivisionId: division.trainingDivisionId, exercises: division.exercises.map(withoutId) })) },
    }),

  async update(id: number, header: SheetPayload, divisions: DivisionPayload[], previous: FullTrainingSheet): Promise<void> {
    await api(`training-sheets/${id}`, { method: "PUT", json: header });

    const keptDivisionIds = divisions.flatMap((division) => (division.id === null ? [] : [division.id]));
    for (const removed of previous.divisions.filter((division) => !keptDivisionIds.includes(division.id))) {
      for (const exercise of removed.exercises) await api(`training-exercises/${exercise.id}`, { method: "DELETE" });
      await api(`training-sheet-divisions/${removed.id}`, { method: "DELETE" });
    }

    for (const division of divisions) {
      const body = { order: division.order, trainingDivisionId: division.trainingDivisionId, trainingSheetId: id };
      let divisionId = division.id;
      if (divisionId === null) divisionId = (await api<Created>("training-sheet-divisions", { method: "POST", json: body })).id;
      else await api(`training-sheet-divisions/${divisionId}`, { method: "PUT", json: body });

      const keptExerciseIds = division.exercises.flatMap((exercise) => (exercise.id === null ? [] : [exercise.id]));
      const previousExercises = previous.divisions.find((item) => item.id === division.id)?.exercises ?? [];
      for (const removed of previousExercises.filter((exercise) => !keptExerciseIds.includes(exercise.id))) {
        await api(`training-exercises/${removed.id}`, { method: "DELETE" });
      }

      for (const exercise of division.exercises) {
        const exerciseBody = { ...withoutId(exercise), trainingSheetDivisionId: divisionId };
        if (exercise.id === null) await api("training-exercises", { method: "POST", json: exerciseBody });
        else await api(`training-exercises/${exercise.id}`, { method: "PUT", json: exerciseBody });
      }
    }
  },

  remove: (id: number) => api<null>(`training-sheets/${id}`, { method: "DELETE" }),
};
