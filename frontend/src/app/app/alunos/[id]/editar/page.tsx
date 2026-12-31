import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentEditor } from "@/features/student/components/StudentEditor";
import type { Student } from "@/features/student/types/studentTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar aluno" };

async function EditStudent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "students.update") || !/^\d+$/.test(id)) redirect("/app/alunos");

  let student: Student;
  try {
    student = await apiServer<Student>(`students/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <StudentEditor student={student} />
    </FreshOnVisit>
  );
}

export default function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditStudent params={params} />
    </Suspense>
  );
}
