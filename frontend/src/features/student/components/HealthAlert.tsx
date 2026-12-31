import { HeartPulse } from "lucide-react";
import type { ReactNode } from "react";

export function HealthAlert({ text, action }: { text: string | null; action?: ReactNode }) {
  return (
    <section className="flex flex-wrap items-start gap-4 rounded-sm border border-l-4 border-l-amber-500 bg-card p-4" aria-label="Restrições de saúde">
      <HeartPulse className="size-6 shrink-0 text-amber-500" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="font-semibold">Restrições de saúde</h2>
        <p className="text-sm wrap-break-word whitespace-pre-line text-muted-foreground">{text ?? "Nenhuma restrição informada."}</p>
      </div>
      {action}
    </section>
  );
}
