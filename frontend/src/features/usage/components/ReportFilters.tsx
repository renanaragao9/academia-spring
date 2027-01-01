"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { REPORT_PERIODS } from "@/features/usage/constants/periods";

const EVERYONE = "todos";

const href = (tab: string, days: number, userId: string) => `/app/relatorios?aba=${tab}&dias=${days}${userId === EVERYONE ? "" : `&usuario=${userId}`}`;

export function ReportFilters({ tab, days, userId, people }: { tab: string; days: number; userId: number | null; people?: { id: number; name: string }[] }) {
  const router = useRouter();
  const selected = userId === null ? EVERYONE : String(userId);

  return (
    <div className="flex flex-wrap items-center gap-2" data-tour="report-filters">
      {REPORT_PERIODS.map((period) => (
        <Button key={period.days} asChild variant={period.days === days ? "default" : "outline"}>
          <Link href={href(tab, period.days, selected)}>{period.label}</Link>
        </Button>
      ))}
      {people && (
        <Select value={selected} onValueChange={(value) => router.push(href(tab, days, value))}>
          <SelectTrigger aria-label="Usuário" className="w-full sm:ml-auto sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EVERYONE}>Todos os usuários</SelectItem>
            {people.map((person) => (
              <SelectItem key={person.id} value={String(person.id)}>
                {person.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
