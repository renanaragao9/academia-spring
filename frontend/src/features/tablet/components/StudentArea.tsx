"use client";

import { ChartNoAxesColumn, Dumbbell, House, LogOut, Package, UserRound } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { PlansScreen } from "@/features/tablet/components/PlansScreen";
import { ProfileScreen } from "@/features/tablet/components/ProfileScreen";
import { ProgressScreen } from "@/features/tablet/components/ProgressScreen";
import { StudentHome } from "@/features/tablet/components/StudentHome";
import { WorkoutScreen } from "@/features/tablet/components/WorkoutScreen";
import type { DoneSeries, TabletStudent } from "@/features/tablet/types/tabletTypes";
import { StudentUsageTracker } from "@/features/usage/components/StudentUsageTracker";
import { tabletTracker } from "@/features/usage/services/studentTracker";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "home", label: "Início", icon: House },
  { id: "workout", label: "Treino", icon: Dumbbell },
  { id: "progress", label: "Evolução", icon: ChartNoAxesColumn },
  { id: "plans", label: "Planos", icon: Package },
  { id: "profile", label: "Perfil", icon: UserRound },
] as const;

export type StudentTab = (typeof TABS)[number]["id"];

interface StudentAreaProps {
  company: PublicCompany;
  student: TabletStudent;
  today: string;
  onCheckIn: () => Promise<boolean>;
  onPhoto: (file: File) => Promise<boolean>;
  onExit: () => void;
  onRestingChange: (isResting: boolean) => void;
}

export function StudentArea({ company, student, today, onCheckIn, onPhoto, onExit, onRestingChange }: StudentAreaProps) {
  const [tab, setTab] = useState<StudentTab>("home");
  const [done, setDone] = useState<DoneSeries>({});
  const { profile } = student;

  return (
    <>
      <StudentUsageTracker tracker={tabletTracker} screen={TABS.find(({ id }) => id === tab)?.label ?? tab} />
      <header className="flex shrink-0 items-center gap-4 px-6 py-4 lg:px-10">
        <UserAvatar name={profile.name} imagePath={profile.imagePath} className="size-14" />
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{profile.name}</p>
          <p className="text-muted-foreground">{profile.code}</p>
        </div>
        <Button type="button" variant="outline" size="lg" className="ml-auto h-14" onClick={onExit}>
          <LogOut /> Sair
        </Button>
      </header>

      <main key={tab} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 lg:px-10">
        {tab === "home" && <StudentHome student={student} today={today} onCheckIn={onCheckIn} onOpen={setTab} />}
        {tab === "workout" && <WorkoutScreen sheets={student.sheets} done={done} onDoneChange={(id, count) => setDone((current) => ({ ...current, [id]: count }))} onRestingChange={onRestingChange} />}
        {tab === "progress" && <ProgressScreen student={student} today={today} />}
        {tab === "plans" && <PlansScreen company={company} currentPlanId={student.plan?.planTypeId ?? null} />}
        {tab === "profile" && <ProfileScreen student={student} today={today} onPhoto={onPhoto} />}
      </main>

      <nav aria-label="Área do aluno" className="grid shrink-0 grid-cols-5 border-t bg-card">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={tab === id ? "page" : undefined}
            onClick={() => setTab(id)}
            className={cn("flex h-20 cursor-pointer flex-col items-center justify-center gap-1 text-sm font-bold outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset sm:text-base", tab === id ? "bg-brand text-brand-foreground" : "text-muted-foreground active:bg-muted")}
          >
            <Icon className="size-7" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
}
