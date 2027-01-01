"use client";

import { ArrowRight, BadgeCheck, Cake, CalendarDays, ChartNoAxesColumn, Check, CircleCheck, Dumbbell, MapPin, Package, TriangleAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { birthdayStatus } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { checkInTime, firstName, greeting, longDate, planProgress, weekDays, weekStreak } from "@/features/tablet/utils/tablet";
import { useCurrentMinute } from "@/features/tablet/utils/useCurrentMinute";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

function Shortcut({ href, icon, title, description }: { href: string; icon: LucideIcon; title: string; description: string }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors active:bg-muted">
      <IconCircle icon={icon} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-bold">{title}</span>
        <span className="text-sm text-muted-foreground wrap-break-word">{description}</span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

export function HomeScreen() {
  const { student, today } = useAppStudent();
  const now = useCurrentMinute();
  const { profile, plan, checkIns } = student;
  const sheet = student.sheets.at(0);
  const time = checkInTime(checkIns, today);
  const streak = weekStreak(checkIns, today);
  const week = weekDays(checkIns, today);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight wrap-anywhere">
          {now ? greeting(now.getHours()) : "Olá"}, {firstName(profile.name)}
        </h1>
        <p className="text-muted-foreground first-letter:uppercase">{longDate(today)}</p>
      </div>

      {birthdayStatus(profile.birthDate, today) === "today" && (
        <p className="flex items-center gap-4 rounded-xl border bg-card p-4 font-bold">
          <IconCircle icon={Cake} /> Feliz aniversário! Bom treino hoje.
        </p>
      )}

      {plan?.overdue && (
        <p className="flex items-center gap-4 rounded-xl border bg-card p-4 font-medium">
          <IconCircle icon={TriangleAlert} /> Sua mensalidade venceu. Fale com a recepção.
        </p>
      )}

      <Link data-track="Começar treino" href="/aluno/treino" className="flex items-center gap-4 rounded-xl bg-brand p-5 text-brand-foreground transition-transform active:scale-[0.98]">
        <IconCircle icon={Dumbbell} tone="inverted" size="lg" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-xl leading-tight font-extrabold">{sheet ? "Começar treino" : "Você ainda não tem ficha"}</span>
          <span className="font-medium wrap-break-word">{sheet ? `${sheet.name} · ${plural(sheet.divisions.length, "treino")}` : "Peça sua ficha ao professor"}</span>
        </span>
        <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
      </Link>

      <section aria-labelledby="week-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-4">
          <IconCircle icon={CalendarDays} />
          <div className="min-w-0">
            <h2 id="week-title" className="text-lg leading-tight font-bold">
              Sua semana
            </h2>
            <p className="text-sm text-muted-foreground">
              {plural(week.filter((day) => day.isDone).length, "treino")}
              {streak > 1 && ` · ${streak} semanas seguidas`}
            </p>
          </div>
        </div>
        <ol className="grid grid-cols-7 gap-1.5">
          {week.map((day) => (
            <li key={day.date} className="flex flex-col items-center gap-1">
              <span className={cn("flex aspect-square w-full max-w-12 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums", day.isDone ? "border-brand bg-brand text-brand-foreground" : day.isToday ? "border-brand" : "border-transparent bg-muted text-muted-foreground")}>{day.isDone ? <Check className="size-5" strokeWidth={3} aria-label="Treinou" /> : Number(day.date.slice(8))}</span>
              <span className={cn("text-xs font-semibold", !day.isToday && "text-muted-foreground")}>{day.isToday ? "Hoje" : day.label}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-center gap-2 text-sm font-medium">
          {time ? <CircleCheck className="size-5 shrink-0 text-brand" aria-hidden="true" /> : <MapPin className="size-5 shrink-0 text-brand" aria-hidden="true" />}
          {time ? `Check-in feito hoje às ${time}` : "Faça o check-in no totem ou na recepção."}
        </p>
      </section>

      <Shortcut href="/aluno/evolucao" icon={ChartNoAxesColumn} title="Evolução" description="Presenças e medidas" />
      {plan && <Shortcut href="/aluno/perfil" icon={BadgeCheck} title="Meu plano" description={`${plan.name} · ${planProgress(plan, today).label}`} />}
      <Shortcut href="/aluno/planos" icon={Package} title="Planos" description="Veja as opções da academia" />
    </div>
  );
}
