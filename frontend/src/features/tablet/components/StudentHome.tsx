"use client";

import { ArrowRight, Cake, CalendarDays, ChartNoAxesColumn, Check, CircleCheck, Dumbbell, Loader2, MapPinCheck, Package, TriangleAlert, UserRound, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { birthdayStatus } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { StudentTab } from "@/features/tablet/components/StudentArea";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";
import { checkInTime, firstName, greeting, longDate, planProgress, weekDays, weekStreak } from "@/features/tablet/utils/tablet";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

interface StudentHomeProps {
  student: TabletStudent;
  today: string;
  onCheckIn: () => Promise<boolean>;
  onOpen: (tab: StudentTab) => void;
}

interface MainActionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  isLoading?: boolean;
  onClick: () => void;
}

function MainAction({ icon, title, description, isLoading = false, onClick }: MainActionProps) {
  return (
    <button data-track={title} type="button" disabled={isLoading} onClick={onClick} className="flex min-h-40 flex-1 cursor-pointer items-center gap-6 rounded-xl bg-brand p-6 text-left text-brand-foreground outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98] disabled:opacity-70 lg:p-8">
      <IconCircle icon={isLoading ? Loader2 : icon} tone="inverted" size="xl" className={isLoading ? "animate-spin" : undefined} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-3xl leading-tight font-extrabold lg:text-4xl">{title}</span>
        <span className="text-xl font-medium wrap-break-word">{description}</span>
      </span>
      <ArrowRight className="size-9 shrink-0" aria-hidden="true" />
    </button>
  );
}

function ShortcutTile({ icon, title, description, onClick }: { icon: LucideIcon; title: string; description: string; onClick: () => void }) {
  return (
    <button data-track={title} type="button" onClick={onClick} className="flex cursor-pointer items-center gap-4 rounded-xl bg-card p-5 text-left outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98]">
      <IconCircle icon={icon} size="lg" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xl leading-tight font-extrabold">{title}</span>
        <span className="text-lg font-medium text-foreground/75 wrap-break-word">{description}</span>
      </span>
    </button>
  );
}

export function StudentHome({ student, today, onCheckIn, onOpen }: StudentHomeProps) {
  const [hello] = useState(() => greeting(new Date().getHours()));
  const [isChecking, setIsChecking] = useState(false);
  const { profile, plan, checkIns } = student;
  const sheet = student.sheets.at(0);
  const time = checkInTime(checkIns, today);
  const streak = weekStreak(checkIns, today);
  const week = weekDays(checkIns, today);
  const sheetSummary = sheet ? `${sheet.name} · ${plural(sheet.divisions.length, "treino")}` : "Peça sua ficha ao professor";

  async function handleCheckIn(): Promise<void> {
    setIsChecking(true);
    await onCheckIn();
    setIsChecking(false);
  }

  return (
    <div className="flex min-h-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight wrap-anywhere lg:text-5xl">
            {hello}, {firstName(profile.name)}
          </h1>
          <p className="text-xl font-medium text-foreground/75 first-letter:uppercase">{longDate(today)}</p>
        </div>
        {birthdayStatus(profile.birthDate, today) === "today" && (
          <p className="flex items-center gap-4 text-xl font-bold text-brand">
            <IconCircle icon={Cake} /> Feliz aniversário! Bom treino hoje.
          </p>
        )}
        {plan?.overdue && (
          <p className="flex items-center gap-4 rounded-xl bg-card px-5 py-3 text-lg font-medium">
            <IconCircle icon={TriangleAlert} /> Passe na recepção para falar sobre seu plano.
          </p>
        )}
      </div>

      <div className="grid flex-1 gap-4 landscape:grid-cols-2">
        <div className="flex flex-col gap-4">
          {time ? (
            <>
              <p role="status" className="flex items-center gap-4 rounded-xl bg-card px-5 py-4 text-xl font-bold">
                <IconCircle icon={CircleCheck} /> Check-in feito às {time}
              </p>
              <MainAction icon={Dumbbell} title={sheet ? "Começar treino" : "Você ainda não tem ficha"} description={sheetSummary} onClick={() => onOpen("workout")} />
            </>
          ) : (
            <MainAction icon={MapPinCheck} title="Fazer check-in" description="Toque aqui para marcar que você veio hoje" isLoading={isChecking} onClick={handleCheckIn} />
          )}
        </div>

        <section aria-labelledby="week-title" className="flex flex-col justify-center gap-6 rounded-xl bg-card p-6">
          <div className="flex items-center gap-4">
            <IconCircle icon={CalendarDays} />
            <div className="min-w-0">
              <h2 id="week-title" className="text-2xl leading-tight font-extrabold">
                Sua semana
              </h2>
              <p className="text-lg font-medium text-foreground/75">
                {plural(week.filter((day) => day.isDone).length, "treino")}
                {streak > 1 && ` · ${streak} semanas seguidas`}
              </p>
            </div>
          </div>
          <ol className="grid grid-cols-7 gap-2">
            {week.map((day) => (
              <li key={day.date} className="flex flex-col items-center gap-2">
                <span className={cn("flex aspect-square w-full max-w-16 items-center justify-center rounded-full border-2 text-lg font-bold tabular-nums", day.isDone ? "border-brand bg-brand text-brand-foreground" : day.isToday ? "border-brand" : "border-transparent bg-background text-foreground/75")}>
                  {day.isDone ? <Check className="size-7" strokeWidth={3} aria-label="Treinou" /> : Number(day.date.slice(8))}
                </span>
                <span className={cn("font-bold", !day.isToday && "text-foreground/75")}>{day.isToday ? "Hoje" : day.label}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {time ? <ShortcutTile icon={UserRound} title="Perfil" description="Seus dados" onClick={() => onOpen("profile")} /> : <ShortcutTile icon={Dumbbell} title="Treino" description={sheetSummary} onClick={() => onOpen("workout")} />}
        <ShortcutTile icon={ChartNoAxesColumn} title="Evolução" description="Presenças e medidas" onClick={() => onOpen("progress")} />
        <ShortcutTile icon={Package} title={plan ? "Meu plano" : "Planos"} description={plan ? `${plan.name} · ${planProgress(plan, today).label}` : "Veja as opções"} onClick={() => onOpen(plan ? "profile" : "plans")} />
      </div>
    </div>
  );
}
