import { Phone, Siren } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmergencyContact({ name, phone }: { name: string | null; phone: string | null }) {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-sm border bg-card p-4" aria-label="Contato de emergência" data-tour="student-emergency">
      <Siren className="size-6 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="font-semibold">Contato de emergência</h2>
        <p className="text-sm wrap-break-word text-muted-foreground">{[name, phone].filter(Boolean).join(" · ") || "Nenhum contato informado."}</p>
      </div>
      {phone && (
        <Button asChild variant="outline">
          <a href={`tel:${phone.replace(/\D/g, "")}`}>
            <Phone aria-hidden="true" /> Ligar
          </a>
        </Button>
      )}
    </section>
  );
}
