"use client";

import { Cake, CalendarCheck, CalendarPlus, CalendarX, Camera, Dumbbell, HeartPulse, Info, Package, Ruler, Target, Weight, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useHasCamera } from "@/components/WebcamCapture";
import { bodyMassIndex, formatStudentDate } from "@/features/student/utils/studentDisplay";
import { ageInYears } from "@/features/student/utils/studentInsights";
import { CameraDialog } from "@/features/tablet/components/CameraDialog";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletPlan, TabletStudent } from "@/features/tablet/types/tabletTypes";
import { planProgress } from "@/features/tablet/utils/tablet";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";

type Item = [icon: LucideIcon, label: string, value: string | null];

function ItemGrid({ items }: { items: Item[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-x-4 gap-y-5">
      {items
        .filter(([, , value]) => value)
        .map(([icon, label, value]) => (
          <div key={label} className="flex items-center gap-4">
            <IconCircle icon={icon} />
            <div className="flex min-w-0 flex-col">
              <dt className="font-medium text-foreground/75">{label}</dt>
              <dd className="text-xl leading-tight font-extrabold wrap-break-word">{value}</dd>
            </div>
          </div>
        ))}
    </dl>
  );
}

function planStatus(plan: TabletPlan): string {
  if (plan.overdue) return "Fale com a recepção";

  return plan.paid ? "Em dia" : `Pagar até ${formatStudentDate(plan.dueDate)}`;
}

function PlanSection({ plan, today }: { plan: TabletPlan; today: string }) {
  const { percent, label } = planProgress(plan, today);

  return (
    <section aria-labelledby="plan-title" className="flex flex-col justify-center gap-5 rounded-xl bg-card p-6">
      <div className="flex flex-wrap items-center gap-4">
        <IconCircle icon={Package} tone="solid" size="lg" />
        <div className="flex min-w-0 flex-1 flex-col-reverse">
          <h2 id="plan-title" className="text-3xl leading-tight font-extrabold wrap-break-word">
            {plan.name}
          </h2>
          <p className="font-medium text-foreground/75">Meu plano</p>
        </div>
        <p className="rounded-full bg-brand/15 px-5 py-2 text-lg font-bold text-brand">{planStatus(plan)}</p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-lg font-bold">{label}</p>
      </div>

      <ItemGrid
        items={[
          [CalendarCheck, "Começou em", formatStudentDate(plan.startDate)],
          [CalendarX, "Vai até", formatStudentDate(plan.endDate)],
        ]}
      />
    </section>
  );
}

export function ProfileScreen({ student, today, onPhoto }: { student: TabletStudent; today: string; onPhoto: (file: File) => Promise<boolean> }) {
  const hasCamera = useHasCamera();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const { profile, plan } = student;
  const age = ageInYears(profile.birthDate, today);
  const items: Item[] = [
    [Target, "Objetivo", profile.goal],
    [Dumbbell, "Professor", profile.responsibleName],
    [Cake, "Idade", age === null ? null : plural(age, "ano")],
    [Weight, "Peso", profile.weight === null ? null : `${formatDecimal(profile.weight)} kg`],
    [Ruler, "Altura", profile.height === null ? null : `${formatDecimal(profile.height)} ${profile.height > 3 ? "cm" : "m"}`],
    [HeartPulse, "IMC", bodyMassIndex(profile.weight, profile.height)],
  ];

  return (
    <div className="grid min-h-full gap-4 portrait:content-start landscape:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section aria-label="Meu perfil" className="flex flex-col items-center justify-center gap-5 rounded-xl bg-card p-6 text-center">
        <UserAvatar name={profile.name} imagePath={profile.imagePath} className="size-[clamp(8rem,26dvh,14rem)] ring-4 ring-brand ring-offset-4 ring-offset-card **:data-[slot=avatar-fallback]:text-6xl" />
        {hasCamera && (
          <Button type="button" variant="outline" className="h-14 rounded-full px-6 text-lg font-bold" onClick={() => setIsCameraOpen(true)}>
            <Camera className="size-6" /> {profile.imagePath ? "Alterar foto" : "Colocar foto"}
          </Button>
        )}
        <div className="flex max-w-full flex-col items-center gap-3">
          <h1 className="max-w-full text-3xl leading-tight font-extrabold tracking-tight text-balance wrap-break-word lg:text-4xl">{profile.name}</h1>
          <p className="rounded-full bg-background px-5 py-2 text-lg font-bold">Código {profile.code}</p>
        </div>
        {profile.entryDate && (
          <p className="flex items-center gap-3 text-lg font-medium text-foreground/75">
            <IconCircle icon={CalendarPlus} /> Aluno desde {formatStudentDate(profile.entryDate)}
          </p>
        )}
      </section>

      <div className="flex min-w-0 flex-col gap-4">
        {plan && <PlanSection plan={plan} today={today} />}
        <section aria-labelledby="data-title" className="flex flex-1 flex-col gap-5 rounded-xl bg-card p-6">
          <h2 id="data-title" className="text-2xl font-extrabold">
            Meus dados
          </h2>
          <div className="my-auto">{items.some(([, , value]) => value) ? <ItemGrid items={items} /> : <p className="text-lg text-foreground/75">Seus dados ainda não foram preenchidos.</p>}</div>
          <p className="flex items-center justify-center gap-3 border-t pt-5 text-center font-medium text-foreground/75">
            <Info className="size-5 shrink-0" aria-hidden="true" /> Algum dado errado? Peça a correção na recepção.
          </p>
        </section>
      </div>
      {isCameraOpen && <CameraDialog onSave={onPhoto} onClose={() => setIsCameraOpen(false)} />}
    </div>
  );
}
