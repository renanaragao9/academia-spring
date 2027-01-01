import { CircleAlert, CircleCheck, CircleMinus, ClipboardList, Receipt, TriangleAlert, type LucideIcon } from "lucide-react";

import { ProfileCard } from "@/features/student/components/ProfileCard";
import type { Situation, Tone } from "@/features/student/utils/studentInsights";
import { cn } from "@/lib/utils";

const TONES: Record<Tone, { icon: LucideIcon; color: string; border: string }> = {
  good: { icon: CircleCheck, color: "text-emerald-500", border: "border-l-emerald-500" },
  warning: { icon: TriangleAlert, color: "text-amber-500", border: "border-l-amber-500" },
  critical: { icon: CircleAlert, color: "text-destructive", border: "border-l-destructive" },
  neutral: { icon: CircleMinus, color: "text-muted-foreground", border: "border-l-muted-foreground" },
};

function SituationCard({ label, icon, situation }: { label: string; icon: LucideIcon; situation: Situation }) {
  const tone = TONES[situation.tone];
  const ToneIcon = tone.icon;

  return (
    <ProfileCard
      label={label}
      icon={icon}
      borderClassName={tone.border}
      eyebrow={label}
      title={
        <>
          <ToneIcon className={cn("size-5 shrink-0", tone.color)} aria-hidden="true" /> {situation.title}
        </>
      }
      detail={situation.detail}
    />
  );
}

export function StudentSituation({ fee, sheet }: { fee: Situation | null; sheet: Situation | null }) {
  if (!fee && !sheet) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2" data-tour="student-situation">
      {fee && <SituationCard label="Financeiro" icon={Receipt} situation={fee} />}
      {sheet && <SituationCard label="Treino" icon={ClipboardList} situation={sheet} />}
    </div>
  );
}
