import { Banknote, ClipboardList, UserCog, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { countRecords, getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

interface CountCardProps {
  title: string;
  icon: LucideIcon;
  path: string;
  permission: string;
  href: string;
  linkLabel: string;
  description: string;
}

async function CountCard({ title, icon: Icon, path, permission, href, linkLabel, description }: CountCardProps) {
  const { permissions } = await getPanelContext();

  if (!can(permissions, permission)) return null;

  const total = await countRecords(path);

  if (total === null) return null;

  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-sm bg-brand-soft">
            <Icon className="size-4 text-brand" aria-hidden="true" />
          </span>
          {title}
        </CardDescription>
        <CardTitle className="text-2xl">{total}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <Link href={href} className="text-sm font-semibold text-primary hover:underline">
          {linkLabel}
        </Link>
      </CardHeader>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-40" />
      </CardContent>
    </Card>
  );
}

export const StudentsCard = () => (
  <CountCard title="Alunos" icon={Users} path="students" permission="students.view" href="/app/alunos" linkLabel="Ver alunos" description="cadastrados na academia" />
);

export const TrainingSheetsCard = () => (
  <CountCard title="Fichas de treino" icon={ClipboardList} path="training-sheets" permission="training-sheets.view" href="/app/fichas" linkLabel="Ver fichas" description="montadas para os alunos" />
);

export const MonthlyFeesCard = () => (
  <CountCard title="Mensalidades" icon={Banknote} path="monthly-fees" permission="monthly-fees.view" href="/app/mensalidades" linkLabel="Ver mensalidades" description="lançadas" />
);

export const UsersCard = () => (
  <CountCard title="Equipe" icon={UserCog} path="users" permission="users.view" href="/app/usuarios" linkLabel="Ver usuários" description="usuários com acesso" />
);
