"use client";

import { ArrowRight, Cake, Clock, Dumbbell, IdCard, Package, UserRoundCheck, type LucideIcon } from "lucide-react";
import Image from "next/image";

import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { TabletHeader } from "@/features/tablet/components/TabletHeader";
import { lowestMonthlyAmount, planOffers } from "@/features/tablet/utils/planOffers";
import { greeting, longDate, TABLET_BFF } from "@/features/tablet/utils/tablet";
import { useCurrentMinute } from "@/features/tablet/utils/useCurrentMinute";
import { brazilTodayIso } from "@/lib/dates";
import { formatBrl } from "@/lib/numbers";
import { cn } from "@/lib/utils";

const STEPS: [icon: LucideIcon, text: string][] = [
  [IdCard, "Digite seu código"],
  [Cake, "Confirme sua data de nascimento"],
  [Dumbbell, "Faça o check-in e veja seu treino"],
];

function Greeting() {
  const now = useCurrentMinute();

  return (
    <div className="flex flex-col gap-3">
      <p className="min-h-8 text-xl font-medium text-foreground/80 first-letter:uppercase lg:text-2xl">{now && longDate(brazilTodayIso(now))}</p>
      <h1 className="text-5xl leading-none font-extrabold tracking-tight text-balance lg:text-7xl">{now ? greeting(now.getHours()) : "Olá"}! Que bom te ver.</h1>
    </div>
  );
}

interface StartTileProps {
  icon: LucideIcon;
  title: string;
  description: string;
  isMain?: boolean;
  onClick: () => void;
}

function StartTile({ icon, title, description, isMain = false, onClick }: StartTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("flex min-h-32 w-full cursor-pointer items-center gap-5 rounded-xl p-6 text-left outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98] lg:min-h-36 lg:px-8", isMain ? "bg-brand text-brand-foreground" : "bg-card")}
    >
      <IconCircle icon={icon} tone={isMain ? "inverted" : "soft"} size="lg" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-2xl leading-tight font-extrabold lg:text-3xl">{title}</span>
        <span className={cn("text-lg font-medium lg:text-xl", !isMain && "text-foreground/80")}>{description}</span>
      </span>
      <ArrowRight className="size-8 shrink-0" aria-hidden="true" />
    </button>
  );
}

export function StartScreen({ company, onEnter, onPlans }: { company: PublicCompany; onEnter: () => void; onPlans: () => void }) {
  const cover = company.settings.heroPhoto;
  const lowestAmount = lowestMonthlyAmount(planOffers(company.plans));

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {cover ? (
          <>
            <Image src={`${TABLET_BFF}/cover?v=${cover}`} alt="" fill unoptimized priority className="object-cover" />
            <div className="absolute inset-0 bg-black/75" />
          </>
        ) : (
          <Dumbbell className="absolute -bottom-32 -left-24 size-[36rem] -rotate-12 text-foreground opacity-5" strokeWidth={1} />
        )}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <TabletHeader company={company} />
        <main className="grid min-h-0 flex-1 gap-8 overflow-y-auto px-6 pt-2 pb-6 lg:gap-12 lg:px-10 lg:pb-10 portrait:content-center landscape:grid-cols-2">
          <div className="flex min-w-0 flex-col justify-center gap-8">
            <Greeting />
            <ol aria-label="Como entrar" className="flex flex-col gap-3">
              {STEPS.map(([icon, text]) => (
                <li key={text} className="flex items-center gap-4 text-xl font-bold">
                  <IconCircle icon={icon} /> {text}
                </li>
              ))}
            </ol>
            {company.openingHours && (
              <div className="flex items-start gap-4 border-t border-foreground/20 pt-6 text-lg">
                <IconCircle icon={Clock} />
                <div className="min-w-0">
                  <h2 className="font-bold">Horário de funcionamento</h2>
                  <p className="font-medium whitespace-pre-line text-foreground/80 wrap-break-word">{company.openingHours}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4 landscape:justify-center">
            <StartTile icon={UserRoundCheck} title="Sou aluno" description="Entrar com meu código" isMain onClick={onEnter} />
            {company.plans.length > 0 && <StartTile icon={Package} title="Conhecer planos" description={lowestAmount === null ? "Ver as opções da academia" : `A partir de ${formatBrl(lowestAmount)} por mês`} onClick={onPlans} />}
          </div>
        </main>
      </div>
    </div>
  );
}
