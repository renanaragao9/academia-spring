import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentEditor } from "@/features/student/components/StudentEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo aluno" };

async function NewStudent() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "students.create")) redirect("/app/alunos");

  return (
    <FreshOnVisit>
      <StudentEditor student={null} />
    </FreshOnVisit>
  );
}

export default function NewStudentPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewStudent />
    </Suspense>
  );
}
