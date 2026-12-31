import type { PublicPlan } from "@/features/landing/types/landingTypes";
import { plural } from "@/lib/plural";

const MONTH_DAYS = 365 / 12;
const TOLERANCE_DAYS = 5;

export interface PlanOffer {
  plan: PublicPlan;
  duration: string | null;
  months: number;
  monthlyAmount: number | null;
  savings: { amount: number; percent: number; comparedTo: string } | null;
  isBestValue: boolean;
}

function wholeMonths(days: number | null): number {
  const months = Math.round((days ?? 0) / MONTH_DAYS);

  return Math.abs((days ?? 0) - months * MONTH_DAYS) <= TOLERANCE_DAYS ? months : 0;
}

function durationLabel(days: number | null, months: number): string | null {
  if (!days || days <= 0) return null;

  return months > 0 ? plural(months, "mês", "meses") : plural(days, "dia");
}

export function planOffers(plans: readonly PublicPlan[]): PlanOffer[] {
  const priced = plans.filter((plan) => plan.amount !== null && plan.amount > 0);
  const reference = priced.filter((plan) => wholeMonths(plan.periodDays) === 1).sort((a, b) => b.amount! - a.amount!).at(0);

  const offers = plans.map((plan) => {
    const months = wholeMonths(plan.periodDays);
    const amount = plan.amount !== null && plan.amount > 0 ? plan.amount : null;
    const saved = reference && amount !== null && months > 1 ? reference.amount! * months - amount : 0;

    return {
      plan,
      months,
      duration: durationLabel(plan.periodDays, months),
      monthlyAmount: amount !== null && months > 0 ? amount / months : null,
      savings: reference && saved > 0 ? { amount: saved, percent: Math.round((saved / (reference.amount! * months)) * 100), comparedTo: reference.name } : null,
      isBestValue: false,
    };
  });

  const best = offers.filter((offer) => offer.savings).sort((a, b) => a.monthlyAmount! - b.monthlyAmount!).at(0);

  return offers.map((offer) => ({ ...offer, isBestValue: offer === best }));
}

export function lowestMonthlyAmount(offers: readonly PlanOffer[]): number | null {
  const amounts = offers.flatMap(({ monthlyAmount }) => monthlyAmount ?? []);

  return amounts.length > 0 ? Math.min(...amounts) : null;
}

export function planGroups(offers: readonly PlanOffer[]): { title: string; offers: PlanOffer[] }[] {
  const isShort = ({ plan, months }: PlanOffer) => months === 0 && plan.periodDays !== null && plan.periodDays > 0 && plan.periodDays < MONTH_DAYS;

  return [
    { title: "1 mês ou mais", offers: offers.filter((offer) => !isShort(offer)) },
    { title: "Poucos dias", offers: offers.filter(isShort) },
  ].filter((group) => group.offers.length > 0);
}
