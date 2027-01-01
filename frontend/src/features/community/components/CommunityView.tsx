"use client";

import { LayoutGrid, Newspaper } from "lucide-react";
import { useState } from "react";

import { CommunityFeed } from "@/features/community/components/CommunityFeed";
import { CommunityGreeting } from "@/features/community/components/CommunityGreeting";
import { CommunityHighlights } from "@/features/community/components/CommunityHighlights";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityCompany } from "@/features/community/types/communityTypes";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "feed", label: "Publicações", icon: Newspaper },
  { id: "highlights", label: "Destaques", icon: LayoutGrid },
] as const;

interface CommunityViewProps {
  api: CommunityApi;
  company: CommunityCompany;
  userName: string;
  today: string;
  placeholder: string;
  canPublish?: boolean;
  canLike?: boolean;
  canModerate?: boolean;
  linksToStudents?: boolean;
}

export function CommunityView({ userName, linksToStudents = false, ...feed }: CommunityViewProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("feed");
  const [version, setVersion] = useState(0);

  return (
    <div className="@container">
      <div className="flex flex-col gap-4">
        <CommunityGreeting name={userName} today={feed.today} />

        <div role="group" aria-label="Partes da comunidade" data-tour="community-tabs" className="grid grid-cols-2 @4xl:hidden">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn("flex h-12 cursor-pointer items-center justify-center gap-2 border-b-3 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", tab === id ? "border-brand" : "text-muted-foreground")}>
              <Icon className="size-5" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className={cn("min-w-0", tab !== "feed" && "@max-4xl:hidden")} data-tour="community-feed">
            <CommunityFeed linksToStudents={linksToStudents} onNoticesChange={() => setVersion((current) => current + 1)} {...feed} />
          </div>
          <aside aria-label="Destaques" data-tour="community-highlights" className={cn("flex min-w-0 flex-col gap-4 @4xl:sticky @4xl:top-20 @4xl:max-h-[calc(100dvh-10.5rem)] @4xl:overflow-y-auto", tab !== "highlights" && "@max-4xl:hidden")}>
            <CommunityHighlights api={feed.api} today={feed.today} version={version} linksToStudents={linksToStudents} />
          </aside>
        </div>
      </div>
    </div>
  );
}
