import { Building2, Clock, ShieldCheck } from "lucide-react";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ChangePasswordForm } from "@/features/profile/components/ChangePasswordForm";
import { ProfileDataForm } from "@/features/profile/components/ProfileDataForm";
import { ProfilePhotoEditor } from "@/features/profile/components/ProfilePhotoEditor";
import type { Profile } from "@/features/profile/types/profileTypes";
import { formatLastLogin } from "@/features/user/utils/userDisplay";
import { apiServer } from "@/lib/api/server";

export const metadata = { title: "Meu perfil" };

async function ProfileContent() {
  const { superAdmin } = await getPanelContext();
  const profile = await apiServer<Profile>("auth/profile");
  const facts = [
    { icon: Building2, label: "Academia", value: profile.companyName ?? "-" },
    { icon: ShieldCheck, label: "Perfil", value: profile.roleName ?? (superAdmin ? "Super administrador" : "-") },
    { icon: Clock, label: "Último acesso", value: formatLastLogin(profile.lastLoginAt) },
  ];

  return (
    <>
      <section className="flex flex-col gap-4 rounded-sm border bg-card p-4 lg:flex-row lg:items-center lg:justify-between" data-tour="profile-summary">
        <div className="flex min-w-0 items-center gap-4">
          <ProfilePhotoEditor profile={profile} />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{profile.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
          </div>
        </div>
        <dl className="grid gap-3 sm:grid-cols-3 sm:gap-6">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm font-medium">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <FreshOnVisit>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <ProfileDataForm profile={profile} />
          <ChangePasswordForm email={profile.email} />
        </div>
      </FreshOnVisit>
    </>
  );
}

export default function ProfilePage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Meu perfil</h1>
        <p className="text-muted-foreground">Seus dados e sua senha de acesso.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ProfileContent />
      </Suspense>
    </>
  );
}
