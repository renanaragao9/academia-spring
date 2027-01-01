"use client";

import { Loader2, Save, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

import { BackLink } from "@/components/BackLink";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { IconCircle } from "@/components/IconCircle";
import { Button } from "@/components/ui/button";

interface RecordFormPageProps {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  isSaving: boolean;
  formError: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

export function FormHeading({ title, description, icon }: { title: string; description?: string; icon?: LucideIcon }) {
  return (
    <div className="flex items-center gap-3">
      {icon && <IconCircle icon={icon} className="size-9 [&_svg]:size-4" />}
      <div className="flex flex-col gap-0.5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}

export function FormBox({ title, icon, tour, children }: { title: string; icon?: LucideIcon; tour?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-sm border p-4" data-tour={tour}>
      <FormHeading title={title} icon={icon} />
      {children}
    </section>
  );
}

export function RecordFormPage({ title, description, backHref, backLabel, isSaving, formError, onSubmit, children }: RecordFormPageProps) {
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (formError) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [formError]);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    const form = event.currentTarget;
    onSubmit(event);
    requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <BackLink href={backHref} label={backLabel} />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>

      {formError && (
        <div ref={errorRef}>
          <FormErrorAlert message={formError} />
        </div>
      )}

      <div className="flex flex-col gap-6" data-tour="form-fields">
        {children}
      </div>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur" data-tour="form-save">
        <Button type="button" variant="ghost" asChild disabled={isSaving}>
          <Link href={backHref}>Cancelar</Link>
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Salvar
        </Button>
      </div>
    </form>
  );
}
