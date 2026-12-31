"use client";

import { MessageCircle, Package } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { contactAction } from "@/features/landing/utils/landing";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { planGroups, planOffers, type PlanOffer } from "@/features/tablet/utils/planOffers";
import { formatBrl } from "@/lib/numbers";
import { cn } from "@/lib/utils";

function PlanCard({ offer, isCurrent }: { offer: PlanOffer; isCurrent: boolean }) {
  const { plan, duration, months, monthlyAmount, savings, isBestValue } = offer;
  const tag = isCurrent ? "Seu plano" : isBestValue ? "Mais econômico" : null;

  return (
    <li className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4", isCurrent && "border-2 border-brand")}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold wrap-break-word">{plan.name}</h3>
          {duration && <p className="text-sm text-muted-foreground">{duration}</p>}
        </div>
        {plan.amount !== null && (
          <div className="shrink-0 text-right">
            <p className="text-xl leading-tight font-extrabold tabular-nums">{formatBrl(plan.amount)}</p>
            {months > 1 && monthlyAmount !== null && <p className="text-sm text-muted-foreground tabular-nums">{formatBrl(monthlyAmount)} por mês</p>}
          </div>
        )}
      </div>
      {plan.description && <p className="text-sm whitespace-pre-line text-muted-foreground wrap-break-word">{plan.description}</p>}
      {(tag || savings) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
          {tag && <span className="rounded-full bg-brand px-3 py-1 text-brand-foreground">{tag}</span>}
          {savings && (
            <span>
              Economize {formatBrl(savings.amount)} em relação ao {savings.comparedTo}
            </span>
          )}
        </div>
      )}
    </li>
  );
}

export function PlansScreen() {
  const { company, student } = useAppStudent();
  const contact = contactAction(company, `Olá! Sou ${student.profile.name}, código ${student.profile.code}, e quero saber sobre os planos.`);
  const groups = planGroups(planOffers(company.plans));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight">Planos</h1>
        <p className="text-muted-foreground">Para contratar ou trocar, fale com a recepção.</p>
      </div>

      {contact && (
        <Button asChild className="h-12 rounded-xl text-base font-bold">
          <a href={contact.href} target={contact.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            <MessageCircle /> {contact.label}
          </a>
        </Button>
      )}

      {groups.length === 0 && <EmptyState icon={Package} title="Nenhum plano disponível agora" />}
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <h2 className="flex items-center gap-4 text-lg font-bold">
            <IconCircle icon={Package} /> {group.title}
          </h2>
          <ul className="flex flex-col gap-3">
            {group.offers.map((offer) => (
              <PlanCard key={offer.plan.id} offer={offer} isCurrent={offer.plan.id === student.plan?.planTypeId} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
