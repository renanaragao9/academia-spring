import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getEquipmentTypes, getExercises, getMuscleGroups } from "@/features/exercise/server/exerciseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TrainingSheetDetail } from "@/features/training-sheet/components/TrainingSheetDetail";
import { getTrainingSheetOptions } from "@/features/training-sheet/server/trainingSheetServer";
import type { FullTrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { buildSheetDetail, periodStatus } from "@/features/training-sheet/utils/sheetDetail";
import { optionName } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Ficha de treino" };

async function SheetContent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.view") || !/^\d+$/.test(id)) redirect("/app/fichas");

  let full: FullTrainingSheet;
  try {
    full = await apiServer<FullTrainingSheet>(`training-sheets/${id}/full`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const [options, muscleGroups, equipmentTypes, exercises] = await Promise.all([
    getTrainingSheetOptions(),
    getMuscleGroups(),
    getEquipmentTypes(),
    can(permissions, "exercises.view") ? getExercises({ search: "", muscleGroups: [] }) : [],
  ]);

  await connection();

  const health = can(permissions, "student-health.view") ? await apiServer<{ restrictions: string | null }>(`students/${full.sheet.studentId}/health`) : null;

  const back = readParam((await searchParams).voltar);
  const backHref = back.startsWith("/app/") ? back : "/app/fichas";
  const editQuery = backHref === "/app/fichas" ? "" : `?voltar=${backHref}`;

  return (
    <TrainingSheetDetail
      sheet={full.sheet}
      studentName={optionName(options.students, full.sheet.studentId)}
      detail={buildSheetDetail(full, { exercises, muscleGroups, equipmentTypes, trainingDivisions: options.trainingDivisions })}
      status={periodStatus(full.sheet.endDate, new Date().toISOString().slice(0, 10))}
      healthRestrictions={health?.restrictions ?? null}
      backHref={backHref}
      editHref={can(permissions, "training-sheets.update") ? `/app/fichas/${full.sheet.id}/editar${editQuery}` : null}
    />
  );
}

export default function TrainingSheetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <SheetContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
