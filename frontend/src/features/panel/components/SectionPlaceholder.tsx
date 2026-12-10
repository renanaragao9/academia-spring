import { Construction } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";

export function SectionPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <EmptyState icon={Construction} title="Em construção" description="Esta tela ainda será montada." />
    </>
  );
}
