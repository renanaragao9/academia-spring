"use client";

import { Footprints, Loader2, LogIn, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { ProfileCard } from "@/features/student/components/ProfileCard";
import { studentService } from "@/features/student/services/studentService";
import type { CheckIn } from "@/features/student/types/studentTypes";
import { attendance, shortDate, type Tone } from "@/features/student/utils/studentInsights";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const BORDERS: Record<Tone, string> = { good: "border-l-emerald-500", warning: "border-l-amber-500", critical: "border-l-destructive", neutral: "border-l-brand" };

interface StudentAttendanceProps {
  studentId: number;
  checkIns: CheckIn[];
  today: string;
  canCreate: boolean;
  canDelete: boolean;
}

export function StudentAttendance({ studentId, checkIns, today, canCreate, canDelete }: StudentAttendanceProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, startTransition] = useTransition();
  const situation = attendance(checkIns, today);
  const todays = checkIns.find((checkIn) => checkIn.createdAt.startsWith(today));
  const busy = isSaving || isRefreshing;

  async function run(action: () => Promise<unknown>, success: string): Promise<void> {
    setIsSaving(true);
    try {
      await action();
      toast.success(success);
      startTransition(() => router.refresh());
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível salvar. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ProfileCard
      label="Frequência"
      icon={Footprints}
      iconClassName={cn(situation.tone === "critical" && "bg-destructive/15 text-destructive")}
      borderClassName={BORDERS[situation.tone]}
      title={situation.title}
      detail={situation.detail}
      tour="student-attendance"
      action={
        <>
          {!todays && canCreate && (
            <Button type="button" disabled={busy} onClick={() => run(() => studentService.checkIn(studentId), "Check-in registrado.")}>
              {busy ? <Loader2 className="animate-spin" /> : <LogIn />} Registrar check-in
            </Button>
          )}
          {todays && canDelete && (
            <Button type="button" variant="outline" disabled={busy} onClick={() => run(() => studentService.undoCheckIn(todays.id), "Check-in desfeito.")}>
              {busy ? <Loader2 className="animate-spin" /> : <Undo2 />} Desfazer
            </Button>
          )}
        </>
      }
    >
      {checkIns.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-xs text-muted-foreground" aria-label="Últimas presenças">
          {checkIns.slice(0, 8).map((checkIn) => (
            <li key={checkIn.id} className="rounded-full border px-3 py-1">
              {shortDate(checkIn.createdAt.slice(0, 10))} às {checkIn.createdAt.slice(11, 16)}
            </li>
          ))}
        </ul>
      )}
    </ProfileCard>
  );
}
