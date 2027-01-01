import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { Skeleton } from "@/components/ui/skeleton";
import { CommunityManager } from "@/features/community/components/CommunityManager";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";

export const metadata = { title: "Comunidade" };

async function CommunityContent() {
  await connection();
  const { user, permissions, company } = await getPanelContext();
  if (!company || !can(permissions, "community.view")) redirect("/app");

  return (
    <CommunityManager
      company={{ name: company.name, imagePath: company.imagePath }}
      userName={user.name}
      today={brazilTodayIso(new Date())}
      canPublish={can(permissions, "community.create")}
      canLike={can(permissions, "community.update")}
      canModerate={can(permissions, "community.delete")}
      linksToStudents={can(permissions, "students.view")}
    />
  );
}

export default function CommunityPage() {
  return (
    <>
      <PageTitle title="Comunidade" description="Publicações dos alunos e da academia. O que a equipe publica aparece com o nome da academia." />

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CommunityContent />
      </Suspense>
    </>
  );
}
