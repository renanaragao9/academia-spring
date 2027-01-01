import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SectionTitle } from "@/components/SectionTitle";

export function Section({ icon, title, description, children }: { icon: LucideIcon; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <SectionTitle icon={icon} title={title} description={description} />
      <div className="max-h-112 overflow-auto rounded-sm border bg-card">{children}</div>
    </section>
  );
}

export function Bars({ items }: { items: { key: string; label: string; value: number; text: string }[] }) {
  const max = Math.max(1, ...items.map(({ value }) => value));

  return (
    <ul className="flex flex-col gap-2 p-4">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 text-sm">
          <span className="text-muted-foreground tabular-nums">{item.label}</span>
          <span className="h-2.5 rounded-full bg-muted">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${(item.value / max) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{item.text}</span>
        </li>
      ))}
    </ul>
  );
}
