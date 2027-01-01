import { HeartPulse } from "lucide-react";
import type { ReactNode } from "react";

import { ProfileCard } from "@/features/student/components/ProfileCard";

export function HealthAlert({ text, action }: { text: string | null; action?: ReactNode }) {
  return <ProfileCard label="Restrições de saúde" icon={HeartPulse} iconClassName="self-start bg-amber-500/15 text-amber-500" borderClassName="border-l-amber-500" title="Restrições de saúde" detail={text ?? "Nenhuma restrição informada."} action={action} />;
}
