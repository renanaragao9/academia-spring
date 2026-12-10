import { Suspense } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";

export const metadata = { title: "Meu perfil" };

async function ProfileContent() {
  const { user, company } = await getPanelContext();

  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{user.name}</CardTitle>
        <CardDescription>{user.email}</CardDescription>
      </CardHeader>
      {company && (
        <CardContent className="text-sm text-muted-foreground">
          Academia: <span className="font-medium text-foreground">{company.name}</span>
        </CardContent>
      )}
    </Card>
  );
}

export default function ProfilePage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Meu perfil</h1>
        <p className="text-muted-foreground">Seus dados de acesso.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-32 w-full max-w-xl" />}>
        <ProfileContent />
      </Suspense>
    </>
  );
}
