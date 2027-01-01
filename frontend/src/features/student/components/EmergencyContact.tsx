import { Phone, Siren } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProfileCard } from "@/features/student/components/ProfileCard";

export function EmergencyContact({ name, phone }: { name: string | null; phone: string | null }) {
  return (
    <ProfileCard
      label="Contato de emergência"
      icon={Siren}
      iconClassName="bg-destructive/15 text-destructive"
      borderClassName="border-l-destructive"
      title="Contato de emergência"
      detail={[name, phone].filter(Boolean).join(" · ") || "Nenhum contato informado."}
      tour="student-emergency"
      action={
        phone && (
          <Button asChild variant="outline">
            <a href={`tel:${phone.replace(/\D/g, "")}`}>
              <Phone aria-hidden="true" /> Ligar
            </a>
          </Button>
        )
      }
    />
  );
}
