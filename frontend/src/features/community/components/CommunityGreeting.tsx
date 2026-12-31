"use client";

import { Moon, Sun, Sunrise } from "lucide-react";

import { IconCircle } from "@/features/tablet/components/IconCircle";
import { firstName, greeting, longDate } from "@/features/tablet/utils/tablet";
import { useCurrentMinute } from "@/features/tablet/utils/useCurrentMinute";

const ICONS: Record<string, typeof Sun> = { "Bom dia": Sunrise, "Boa tarde": Sun, "Boa noite": Moon };

export function CommunityGreeting({ name, today }: { name: string; today: string }) {
  const now = useCurrentMinute();
  const salutation = now ? greeting(now.getHours()) : "Olá";

  return (
    <section className="flex items-center gap-4 rounded-xl border bg-card p-4 @4xl:px-6 @4xl:py-5">
      <IconCircle icon={ICONS[salutation] ?? Sun} tone="solid" className="@4xl:size-14" />
      <div className="min-w-0">
        <h2 className="text-xl leading-tight font-extrabold wrap-anywhere @4xl:text-2xl">
          {salutation}, {firstName(name)}!
        </h2>
        <p className="text-sm text-muted-foreground first-letter:uppercase">{longDate(today)}</p>
      </div>
    </section>
  );
}
