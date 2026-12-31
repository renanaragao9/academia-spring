"use client";

import { ArrowLeft, Maximize } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { TABLET_BFF } from "@/features/tablet/utils/tablet";
import { useCurrentMinute } from "@/features/tablet/utils/useCurrentMinute";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { formatClock } from "@/lib/dateTime";

function Clock() {
  const now = useCurrentMinute();

  return <span className="text-2xl font-bold tabular-nums">{now && formatClock(now)}</span>;
}

export function TabletHeader({ company, onBack }: { company: PublicCompany; onBack?: () => void }) {
  return (
    <header className="flex shrink-0 items-center gap-4 px-6 py-4 lg:px-10">
      {onBack && (
        <Button type="button" variant="outline" size="lg" className="h-14" onClick={onBack}>
          <ArrowLeft /> Início
        </Button>
      )}
      <UserAvatar name={company.name} imagePath={company.photoVersion ? `${TABLET_BFF}/logo?v=${company.photoVersion}` : null} className="size-14" />
      <span className="min-w-0 truncate text-xl font-bold">{company.name}</span>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <Clock />
        {!onBack && (
          <Button type="button" variant="ghost" size="icon-lg" aria-label="Tela cheia" onClick={() => void document.documentElement.requestFullscreen?.().catch(() => null)}>
            <Maximize />
          </Button>
        )}
      </div>
    </header>
  );
}
