"use client";

import { ArrowRight, Cake, Check, Hash, IdCard, Keyboard, Loader2, Pencil, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { Keypad } from "@/features/tablet/components/Keypad";
import { TabletHeader } from "@/features/tablet/components/TabletHeader";
import { tabletService } from "@/features/tablet/services/tabletService";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";
import { birthDateParts, birthDateToIso, displayCode, maskBirthDate } from "@/features/tablet/utils/tablet";
import { ApiError } from "@/lib/api/errors";
import { onlyDigits } from "@/lib/masks";
import { cn } from "@/lib/utils";

const CODE_LENGTH = 40;
const CODE_DIGITS = 9;

interface IdentifyScreenProps {
  company: PublicCompany;
  onBack: () => void;
  onIdentified: (student: TabletStudent) => void;
}

function StepItem({ icon, label, isActive, isDone = false }: { icon: LucideIcon; label: string; isActive: boolean; isDone?: boolean }) {
  return (
    <li aria-current={isActive ? "step" : undefined} className={cn("flex items-center gap-3", !isActive && !isDone && "text-foreground/60")}>
      <IconCircle icon={icon} tone={isActive ? "solid" : "soft"} /> {label}
    </li>
  );
}

export function IdentifyScreen({ company, onBack, onIdentified }: IdentifyScreenProps) {
  const [step, setStep] = useState<"code" | "birthDate">("code");
  const [code, setCode] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [hasLetters, setHasLetters] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const isOpen = useRef(true);

  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const isCode = step === "code";
  const value = isCode ? code : birthDate;

  function change(next: string): void {
    setError(null);
    if (isCode) setCode(hasLetters ? next.slice(0, CODE_LENGTH) : onlyDigits(next).slice(0, CODE_DIGITS));
    else setBirthDate(maskBirthDate(next));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isCode) {
      if (code.trim()) setStep("birthDate");
      else setError("Digite seu código.");
      return;
    }

    const iso = birthDateToIso(birthDate);
    if (!iso) {
      setError("Digite dia, mês e ano, como 05/09/1998.");
      return;
    }

    setIsEntering(true);
    try {
      const student = await tabletService.enter(code.trim(), iso);
      if (isOpen.current) onIdentified(student);
      else void tabletService.leave().catch(() => null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Não foi possível entrar. Tente de novo.");
      setBirthDate("");
      setIsEntering(false);
    }
  }

  function backToCode(): void {
    setStep("code");
    setBirthDate("");
    setError(null);
  }

  const inputProps = {
    id: "tablet-value",
    autoFocus: true,
    autoComplete: "off",
    value,
    disabled: isEntering,
    "aria-invalid": Boolean(error),
    "aria-describedby": "tablet-message",
    onChange: (event: ChangeEvent<HTMLInputElement>) => change(event.target.value),
  };

  return (
    <>
      <TabletHeader company={company} onBack={onBack} />
      <main className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 lg:px-10">
        <div className="mx-auto grid min-h-full w-full max-w-6xl content-center items-center gap-8 lg:gap-16 landscape:grid-cols-2">
          <form id="tablet-identify" onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-6">
            <ol aria-label="Etapas" className="flex items-center gap-4 text-lg font-bold">
              <StepItem icon={isCode ? IdCard : Check} label="Código" isActive={isCode} isDone={!isCode} />
              <li aria-hidden="true" className={cn("h-0.5 w-8 shrink-0", isCode ? "bg-border" : "bg-brand")} />
              <StepItem icon={Cake} label="Nascimento" isActive={!isCode} />
            </ol>

            <div className="flex flex-col gap-2">
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance lg:text-5xl">
                <label htmlFor="tablet-value">{isCode ? "Qual é o seu código?" : "Quando você nasceu?"}</label>
              </h1>
              <p className="text-xl font-medium text-foreground/80">{isCode ? (hasLetters ? "Digite o código como está no seu cadastro." : "Digite só os números do seu código.") : "Digite o dia, o mês e o ano."}</p>
            </div>

            {isCode ? (
              <div className={cn("flex h-[clamp(4rem,13dvh,6rem)] items-center gap-3 rounded-xl border-2 bg-card px-6 text-5xl font-extrabold", error ? "border-destructive" : "border-input focus-within:border-brand")}>
                {!hasLetters && (
                  <span className="text-foreground/60" aria-hidden="true">
                    AL
                  </span>
                )}
                <input {...inputProps} key={String(hasLetters)} inputMode={hasLetters ? "text" : "none"} placeholder={hasLetters ? "" : "000"} className="h-full min-w-0 flex-1 bg-transparent tracking-wider uppercase outline-none placeholder:text-foreground/25" />
              </div>
            ) : (
              <div className="relative">
                <div aria-hidden="true" className="grid grid-cols-[1fr_1fr_1.6fr] gap-3">
                  {birthDateParts(birthDate).map((part) => (
                    <div key={part.label} className="flex flex-col gap-2">
                      <span className={cn("flex h-[clamp(4rem,13dvh,6rem)] items-center justify-center rounded-xl border-2 bg-card text-4xl font-extrabold tracking-wider tabular-nums lg:text-5xl", error ? "border-destructive" : part.isActive ? "border-brand" : "border-input")}>
                        {part.digits}
                        <span className="text-foreground/25">{"0".repeat(part.size - part.digits.length)}</span>
                      </span>
                      <span className="text-center text-lg font-bold text-foreground/80">{part.label}</span>
                    </div>
                  ))}
                </div>
                <input {...inputProps} inputMode="none" className="absolute inset-0 size-full cursor-default opacity-0" />
              </div>
            )}

            <p id="tablet-message" role={error ? "alert" : undefined} className={cn("min-h-7 text-lg", error ? "font-bold text-destructive" : "font-medium text-foreground/80")}>
              {error ?? (isCode ? "Não sabe seu código? Pergunte na recepção." : "Usamos a data só para confirmar que é você.")}
            </p>

            {isCode ? (
              <Button
                type="button"
                variant="outline"
                className="h-14 self-start text-lg"
                onClick={() => {
                  setHasLetters(!hasLetters);
                  setCode("");
                  setError(null);
                }}
              >
                {hasLetters ? <Hash /> : <Keyboard />} {hasLetters ? "Meu código só tem números" : "Meu código é diferente"}
              </Button>
            ) : (
              <Button type="button" variant="outline" className="h-14 self-start text-lg" disabled={isEntering} onClick={backToCode}>
                <Pencil /> Trocar código {displayCode(code)}
              </Button>
            )}
          </form>

          <div className="flex w-full max-w-lg flex-col gap-3 justify-self-center">
            <Keypad disabled={isEntering} onDigit={(digit) => change(value + digit)} onErase={() => change(isCode ? value.slice(0, -1) : onlyDigits(value).slice(0, -1))} onClear={() => change("")} />
            <Button type="submit" form="tablet-identify" className="h-[clamp(3.5rem,11dvh,5rem)] rounded-lg text-2xl font-extrabold" disabled={isEntering}>
              {isEntering ? "Entrando" : isCode ? "Continuar" : "Entrar"} {isEntering ? <Loader2 className="size-7 animate-spin" /> : <ArrowRight className="size-7" />}
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
