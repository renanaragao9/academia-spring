import { Check, Rocket } from "lucide-react";
import Link from "next/link";

import { SectionTitle } from "@/components/SectionTitle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ImportCatalogButton } from "@/features/exercise/components/ImportCatalogButton";
import { FinishOnboardingButton } from "@/features/onboarding/components/FinishOnboardingButton";
import type { OnboardingStep } from "@/features/onboarding/utils/onboardingSteps";
import { cn } from "@/lib/utils";

interface OnboardingCardProps {
  steps: OnboardingStep[];
  canImport: boolean;
}

function StepRow({ step, position, canImport }: { step: OnboardingStep; position: number; canImport: boolean }) {
  const { key, title, description, action, href, isDone, isNext } = step;

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums",
            isNext && "border-brand text-brand",
            isDone && "border-brand bg-brand text-brand-foreground",
          )}
          aria-hidden="true"
        >
          {isDone ? <Check className="size-4" /> : position}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
          <p className={cn("font-semibold", isDone && "text-muted-foreground line-through")}>
            {title}
            {isDone && <span className="sr-only"> (concluído)</span>}
          </p>
          {!isDone && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>

      {!isDone && (
        <div className="flex flex-col gap-2 pl-10 sm:flex-row sm:pl-0">
          {key === "exercises" && canImport && <ImportCatalogButton />}
          <Button asChild variant={isNext ? "default" : "outline"} className="h-10 px-4 text-sm">
            <Link href={href}>{action}</Link>
          </Button>
        </div>
      )}
    </li>
  );
}

export function OnboardingCard({ steps, canImport }: OnboardingCardProps) {
  const done = steps.filter(({ isDone }) => isDone).length;
  const isComplete = done === steps.length;

  return (
    <section data-tour="overview-onboarding">
      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 border-b p-4">
          <div className="flex items-start justify-between gap-3">
            <SectionTitle
              icon={Rocket}
              title="Primeiros passos"
              description={isComplete ? "Tudo pronto. A academia já pode usar o sistema." : "Siga a ordem para deixar a academia pronta para usar."}
            />
            <FinishOnboardingButton isComplete={isComplete} />
          </div>
          <div className="flex items-center gap-3">
            <div role="progressbar" aria-label="Passos concluídos" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(done / steps.length) * 100}%` }} />
            </div>
            <p className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
              {done} de {steps.length}
            </p>
          </div>
        </div>
        <ol className="divide-y">
          {steps.map((step, index) => (
            <StepRow key={step.key} step={step} position={index + 1} canImport={canImport} />
          ))}
        </ol>
      </Card>
    </section>
  );
}
