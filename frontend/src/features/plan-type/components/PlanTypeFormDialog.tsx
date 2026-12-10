"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { planTypeService } from "@/features/plan-type/services/planTypeService";
import { EMPTY_PLAN_TYPE_FORM, type PlanType, type PlanTypeFormValues } from "@/features/plan-type/types/planTypeTypes";
import { planTypeToForm } from "@/features/plan-type/utils/planTypeDisplay";
import { toPlanTypePayload, validatePlanType, type PlanTypeFormErrors } from "@/features/plan-type/validators/planTypeValidators";
import { ApiError } from "@/lib/api/errors";

interface PlanTypeFormDialogProps {
  planType: PlanType | null;
  onOpenChange: (open: boolean) => void;
}

export function PlanTypeFormDialog({ planType, onOpenChange }: PlanTypeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<PlanTypeFormValues>(planType ? planTypeToForm(planType) : EMPTY_PLAN_TYPE_FORM);
  const [errors, setErrors] = useState<PlanTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = planType !== null;

  function set<Key extends keyof PlanTypeFormValues>(key: Key, value: PlanTypeFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validatePlanType(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (planType) await planTypeService.update(planType.id, toPlanTypePayload(values));
      else await planTypeService.store(toPlanTypePayload(values));

      toast.success(isEdit ? "Plano atualizado." : "Plano criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name"), amountBase: caught.firstError("amountBase"), periodDays: caught.firstError("periodDays") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o plano. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar plano" : "Incluir plano"}
      description="Planos oferecidos aos alunos."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="plan-type-name" label="Nome" required placeholder="Ex.: Mensal" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="plan-type-amount" label="Valor (R$)" placeholder="Ex.: 120,00" value={values.amountBase} onChange={(value) => set("amountBase", value)} error={errors.amountBase} disabled={isSaving} />
        <TextField id="plan-type-period" label="Duração (dias)" placeholder="Ex.: 30" value={values.periodDays} onChange={(value) => set("periodDays", value)} error={errors.periodDays} disabled={isSaving} />
      </div>
      <TextAreaField id="plan-type-description" label="Descrição" placeholder="Ex.: Acesso ilimitado por mês" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="plan-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="plan-type-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
