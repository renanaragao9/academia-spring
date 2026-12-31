"use client";

import { CalendarCheck, CalendarDays, Dumbbell, Flame, Package, PiggyBank, Store, Ticket, Trophy, type LucideIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { EmptyState } from "@/components/EmptyState";
import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { planGroups, planOffers, type PlanOffer } from "@/features/tablet/utils/planOffers";
import { addDaysIso, brazilTodayIso } from "@/lib/dates";
import { formatBrl } from "@/lib/numbers";
import { cn } from "@/lib/utils";

const brDate = (iso: string) => iso.split("-").reverse().join("/");

function planTag(offer: PlanOffer, currentPlanId: number | null): string | null {
  if (offer.plan.id === currentPlanId) return "Seu plano";

  return offer.isBestValue ? "Mais econômico" : null;
}

function monthlyLabel({ months, monthlyAmount }: PlanOffer): string | null {
  return months > 1 && monthlyAmount !== null ? `${formatBrl(monthlyAmount)} por mês` : null;
}

function planIcon({ plan, months }: PlanOffer): LucideIcon {
  if (months >= 12) return Trophy;
  if (months > 1) return Flame;
  if (months === 1 || !plan.periodDays) return Dumbbell;

  return plan.periodDays === 1 ? Ticket : CalendarDays;
}

function PlanCard({ offer, tag, isSelected, onSelect }: { offer: PlanOffer; tag: string | null; isSelected: boolean; onSelect: () => void }) {
  const { plan, duration } = offer;
  const monthly = monthlyLabel(offer);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        "flex size-full min-h-40 cursor-pointer flex-col justify-between gap-3 rounded-xl p-5 text-left font-medium outline-none transition-[transform,background-color] focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.97]",
        isSelected ? "bg-brand text-brand-foreground" : "bg-card",
      )}
    >
      <span className="flex w-full flex-wrap items-center justify-between gap-2">
        <IconCircle icon={planIcon(offer)} tone={isSelected ? "inverted" : "soft"} />
        {tag && <span className={cn("rounded-full px-3 py-1 text-sm font-bold", isSelected ? "bg-brand-foreground text-brand" : "bg-brand text-brand-foreground")}>{tag}</span>}
      </span>
      <span className="flex w-full flex-col gap-1">
        <span className="text-xl leading-tight font-extrabold wrap-break-word">{plan.name}</span>
        {duration && <span className={cn("text-lg", !isSelected && "text-foreground/75")}>{duration}</span>}
      </span>
      {plan.amount !== null && (
        <span className="flex flex-col">
          <span className="text-2xl font-extrabold tabular-nums">{formatBrl(plan.amount)}</span>
          {monthly && <span className={cn("tabular-nums", !isSelected && "text-foreground/75")}>{monthly}</span>}
        </span>
      )}
    </button>
  );
}

function PlanFact({ icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <IconCircle icon={icon} />
      <span className="min-w-0 wrap-break-word">{children}</span>
    </li>
  );
}

function PlanDetail({ offer, contact, today }: { offer: PlanOffer; contact: string | null; today: string }) {
  const { plan, duration, savings } = offer;
  const monthly = monthlyLabel(offer);

  return (
    <section aria-live="polite" aria-label="Plano escolhido" className="flex flex-col overflow-hidden rounded-xl bg-card font-medium">
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center gap-4">
          <IconCircle icon={planIcon(offer)} tone="solid" size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-3xl leading-tight font-extrabold wrap-break-word">{plan.name}</h2>
            {duration && <p className="text-xl text-foreground/75">{duration} de treino</p>}
          </div>
        </div>

        {plan.amount === null ? (
          <p className="text-2xl font-extrabold">Consulte o valor na recepção</p>
        ) : (
          <div className="flex flex-col gap-1">
            <p className="text-5xl font-extrabold tracking-tight text-brand tabular-nums">{formatBrl(plan.amount)}</p>
            {monthly && <p className="text-xl">Equivale a {monthly}</p>}
          </div>
        )}

        {(savings || Boolean(plan.periodDays)) && (
          <ul className="flex flex-col gap-4 text-lg">
            {savings && (
              <PlanFact icon={PiggyBank}>
                Você economiza <strong className="font-extrabold">{formatBrl(savings.amount)}</strong> em relação ao plano {savings.comparedTo}
              </PlanFact>
            )}
            {plan.periodDays !== null && plan.periodDays > 0 && (
              <PlanFact icon={CalendarCheck}>
                Começando hoje, vale até <strong className="font-extrabold">{brDate(addDaysIso(today, plan.periodDays))}</strong>
              </PlanFact>
            )}
          </ul>
        )}

        {plan.description && <p className="text-lg whitespace-pre-line text-foreground/75 wrap-break-word">{plan.description}</p>}
      </div>

      <div className="flex items-center gap-4 bg-brand px-6 py-4 text-brand-foreground">
        <IconCircle icon={Store} tone="inverted" />
        <div className="min-w-0">
          <p className="text-xl font-extrabold">Gostou? Fale com a recepção</p>
          {contact && <p className="text-lg wrap-anywhere">Ou chame no {contact}</p>}
        </div>
      </div>
    </section>
  );
}

export function PlansScreen({ company, currentPlanId }: { company: PublicCompany; currentPlanId: number | null }) {
  const detailRef = useRef<HTMLDivElement>(null);
  const [today] = useState(() => brazilTodayIso(new Date()));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const offers = planOffers(company.plans);
  const groups = planGroups(offers);
  const find = (id: number | null) => offers.find((offer) => offer.plan.id === id);
  const selected = find(selectedId) ?? find(currentPlanId) ?? offers.find((offer) => offer.isBestValue) ?? groups.at(0)?.offers[0];
  const group = groups.find((item) => selected && item.offers.includes(selected));

  function select(id: number): void {
    setSelectedId(id);
    detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  if (!selected || !group) return <EmptyState icon={Package} title="Nenhum plano disponível agora" description="Fale com a recepção." className="py-20 [&_p]:text-xl" />;

  return (
    <div className="mx-auto flex w-full max-w-[96rem] flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">Escolha seu plano</h1>
        {groups.length > 1 && (
          <div role="group" aria-label="Duração dos planos" className="flex rounded-full bg-card p-1.5">
            {groups.map((item) => (
              <button
                key={item.title}
                type="button"
                aria-pressed={item === group}
                onClick={() => item !== group && setSelectedId((item.offers.find((offer) => offer.plan.id === currentPlanId || offer.isBestValue) ?? item.offers[0]).plan.id)}
                className={cn("h-14 cursor-pointer rounded-full px-6 text-lg font-bold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-ring", item === group ? "bg-foreground text-background" : "text-foreground/75")}
              >
                {item.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 landscape:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div ref={detailRef} className="landscape:sticky landscape:top-0">
          <PlanDetail offer={selected} contact={company.whatsapp ?? company.phone} today={today} />
        </div>
        <ul aria-label={group.title} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,12.5rem),1fr))] gap-4">
          {group.offers.map((offer) => (
            <li key={offer.plan.id}>
              <PlanCard offer={offer} tag={planTag(offer, currentPlanId)} isSelected={offer === selected} onSelect={() => select(offer.plan.id)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
