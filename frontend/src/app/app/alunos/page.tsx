import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { StudentsManager } from "@/features/student/components/StudentsManager";
import { getStudents } from "@/features/student/server/studentServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Alunos" };

async function StudentsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "students.view")) redirect("/app");

  const students = await getStudents({ search });

  return (
    <>
      <StudentsManager
        students={students}
        canCreate={can(permissions, "students.create")}
        canUpdate={can(permissions, "students.update")}
        canDelete={can(permissions, "students.delete")}
        search={<SearchForm action="/app/alunos" defaultValue={search} placeholder="Buscar por nome, código ou e-mail" />}
      />
    </>
  );
}

export default function StudentsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Alunos</h1>
        <p className="text-muted-foreground">Cadastro e acompanhamento dos alunos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <StudentsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
