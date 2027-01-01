"use client";

import { Cake, CalendarCheck, CalendarPlus, CalendarX, Camera, Dumbbell, HeartPulse, LogOut, Mail, Package, Phone, Ruler, Target, Weight, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { InfoNotice } from "@/components/InfoNotice";
import { PhotoDialog } from "@/components/PhotoDialog";
import { Button } from "@/components/ui/button";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { appStudentService } from "@/features/AppStudent/services/appStudentService";
import { APP_STUDENT_LOGIN } from "@/features/AppStudent/utils/appStudentPaths";
import { ChangePasswordForm } from "@/features/profile/components/ChangePasswordForm";
import { bodyMassIndex, formatStudentDate } from "@/features/student/utils/studentDisplay";
import { ageInYears } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { planProgress } from "@/features/tablet/utils/tablet";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { toast } from "@/lib/toast";

type Item = [icon: LucideIcon, label: string, value: string | null];

function ItemList({ items }: { items: Item[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items
        .filter(([, , value]) => value)
        .map(([icon, label, value]) => (
          <div key={label} className="flex items-center gap-4">
            <IconCircle icon={icon} />
            <div className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-bold wrap-anywhere">{value}</dd>
            </div>
          </div>
        ))}
    </dl>
  );
}

export function ProfileScreen() {
  const { student, email, phone, today } = useAppStudent();
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const { profile, plan } = student;
  const age = ageInYears(profile.birthDate, today);
  const progress = plan && planProgress(plan, today);

  async function leave(): Promise<void> {
    setIsLeaving(true);
    try {
      await appStudentService.logout();
      window.location.replace(APP_STUDENT_LOGIN);
    } catch {
      setIsLeaving(false);
      toast.error("Não foi possível sair. Tente de novo.");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Meu perfil" className="flex flex-col items-center gap-4 rounded-xl border bg-card p-6 text-center">
        <UserAvatar name={profile.name} imagePath={profile.imagePath} className="size-32 ring-4 ring-brand ring-offset-4 ring-offset-card **:data-[slot=avatar-fallback]:text-4xl" />
        <div>
          <h1 className="text-2xl leading-tight font-extrabold tracking-tight wrap-anywhere">{profile.name}</h1>
          <p className="text-muted-foreground">Código {profile.code}</p>
        </div>
        <Button type="button" variant="outline" className="h-11" onClick={() => setIsPhotoOpen(true)}>
          <Camera /> {profile.imagePath ? "Alterar foto" : "Colocar foto"}
        </Button>
      </section>

      {plan && progress && (
        <section aria-labelledby="plan-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
          <div className="flex items-center gap-4">
            <IconCircle icon={Package} />
            <div className="min-w-0 flex-1">
              <h2 id="plan-title" className="text-lg leading-tight font-bold wrap-break-word">
                {plan.name}
              </h2>
              <p className="text-sm text-muted-foreground">{plan.overdue ? "Mensalidade vencida. Fale com a recepção." : plan.paid ? "Em dia" : `Pagar até ${formatStudentDate(plan.dueDate)}`}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <div className="h-full rounded-full bg-brand" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="text-sm font-semibold">{progress.label}</p>
          </div>
          <ItemList
            items={[
              [CalendarCheck, "Começou em", formatStudentDate(plan.startDate)],
              [CalendarX, "Vai até", formatStudentDate(plan.endDate)],
            ]}
          />
        </section>
      )}

      <section aria-labelledby="data-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <h2 id="data-title" className="text-lg font-bold">
          Meus dados
        </h2>
        <ItemList
          items={[
            [Mail, "E-mail", email],
            [Phone, "Telefone", phone],
            [Target, "Objetivo", profile.goal],
            [Dumbbell, "Professor", profile.responsibleName],
            [Cake, "Idade", age === null ? null : plural(age, "ano")],
            [Weight, "Peso", profile.weight === null ? null : `${formatDecimal(profile.weight)} kg`],
            [Ruler, "Altura", profile.height === null ? null : `${formatDecimal(profile.height)} ${profile.height > 3 ? "cm" : "m"}`],
            [HeartPulse, "IMC", bodyMassIndex(profile.weight, profile.height)],
            [CalendarPlus, "Aluno desde", profile.entryDate && formatStudentDate(profile.entryDate)],
          ]}
        />
        <InfoNotice message="Algum dado errado? Peça a correção na recepção." />
      </section>

      <ChangePasswordForm email={email} onChangePassword={appStudentService.changePassword} />

      <Button type="button" variant="outline" className="h-12" disabled={isLeaving} onClick={leave}>
        <LogOut /> Sair da conta
      </Button>

      {isPhotoOpen && <PhotoDialog title="Sua foto" name={profile.name} imagePath={profile.imagePath} onUpload={appStudentService.uploadPhoto} onRemove={appStudentService.removePhoto} onClose={() => setIsPhotoOpen(false)} />}
    </div>
  );
}
