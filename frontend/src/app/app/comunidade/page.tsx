import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { CommunityManager } from "@/features/community/components/CommunityManager";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";

export const metadata = { title: "Comunidade" };

async function CommunityContent() {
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
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Comunidade</h1>
        <p className="text-muted-foreground">Publicações dos alunos e da academia. O que a equipe publica aparece com o nome da academia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CommunityContent />
      </Suspense>
    </>
  );
}
