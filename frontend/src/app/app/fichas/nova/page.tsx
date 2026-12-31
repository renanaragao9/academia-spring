import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TrainingSheetEditor } from "@/features/training-sheet/components/TrainingSheetEditor";
import { getTrainingSheetDrafts, getTrainingSheetOptions } from "@/features/training-sheet/server/trainingSheetServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Nova ficha de treino" };

async function NewSheet({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.create")) redirect("/app/fichas");

  const student = readParam(params.aluno);
  const studentId = /^\d+$/.test(student) ? Number(student) : undefined;

  const draftParam = readParam(params.rascunho);
  const draft = /^\d+$/.test(draftParam) ? (await getTrainingSheetDrafts()).find((item) => item.id === Number(draftParam)) : undefined;

  return (
    <FreshOnVisit>
      <TrainingSheetEditor canSaveTemplate={can(permissions, "training-sheets.create")} canDeleteTemplate={can(permissions, "training-sheets.delete")} full={null} options={await getTrainingSheetOptions()} defaultStudentId={studentId} draft={draft} backHref={studentId ? `/app/alunos/${studentId}` : "/app/fichas"} />
    </FreshOnVisit>
  );
}

export default function NewTrainingSheetPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewSheet searchParams={searchParams} />
    </Suspense>
  );
}
