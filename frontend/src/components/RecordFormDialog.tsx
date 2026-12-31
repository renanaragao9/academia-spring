"use client";

import { Loader2, Save, X } from "lucide-react";
import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

import { FormErrorAlert } from "@/components/FormErrorAlert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface RecordFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel?: string;
  className?: string;
  savingLabel?: string;
  isSaving: boolean;
  formError: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}

export function RecordFormDialog({ open, onOpenChange, title, description, submitLabel, className, savingLabel = "Salvando...", isSaving, formError, onSubmit, children }: RecordFormDialogProps) {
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
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className={cn("h-(--vvh,100dvh) max-h-(--vvh,100dvh) w-screen max-w-none rounded-none overflow-y-auto sm:h-auto sm:max-h-[92dvh] sm:w-full sm:rounded-sm sm:max-w-4xl", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-6">
          <FieldGroup className="gap-5">
            {formError && (
              <div ref={errorRef}>
                <FormErrorAlert message={formError} />
              </div>
            )}
            {children}
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" className="w-full cursor-pointer sm:w-auto" disabled={isSaving} onClick={() => onOpenChange(false)}>
              <X />
              Fechar
            </Button>
            {submitLabel && (
              <Button type="submit" className="w-full cursor-pointer sm:w-auto" disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
                {isSaving ? savingLabel : submitLabel}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
