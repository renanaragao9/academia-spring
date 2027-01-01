"use client";

import { Banknote, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { planTypeService } from "@/features/plan-type/services/planTypeService";
import { EMPTY_PLAN_TYPE_FORM, type PlanType, type PlanTypeFormValues } from "@/features/plan-type/types/planTypeTypes";
import { planTypeToForm } from "@/features/plan-type/utils/planTypeDisplay";
import { toPlanTypePayload, validatePlanType, type PlanTypeFormErrors } from "@/features/plan-type/validators/planTypeValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface PlanTypeEditorProps {
  planType: PlanType | null;
}

export function PlanTypeEditor({ planType }: PlanTypeEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<PlanTypeFormValues>(planType ? planTypeToForm(planType) : EMPTY_PLAN_TYPE_FORM);
  const [errors, setErrors] = useState<PlanTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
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
      router.push("/app/tipos-plano");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name"), amountBase: caught.firstError("amountBase"), periodDays: caught.firstError("periodDays") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o plano. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar plano" : "Novo plano"}
      description="Planos oferecidos aos alunos."
      backHref="/app/tipos-plano"
      backLabel="Planos"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do plano" icon={Package}>
        <TextField id="plan-type-name" label="Nome" required placeholder="Ex.: Mensal" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <TextAreaField id="plan-type-description" label="Descrição" placeholder="Ex.: Acesso ilimitado por mês" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="plan-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="plan-type-active">Ativo</FieldLabel>
        </div>
      </FormBox>

      <FormBox title="Valor e duração" icon={Banknote}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="plan-type-amount" label="Valor (R$)" placeholder="Ex.: 120,00" value={values.amountBase} onChange={(value) => set("amountBase", value)} error={errors.amountBase} disabled={isSaving} />
          <TextField id="plan-type-period" label="Duração (dias)" placeholder="Ex.: 30" value={values.periodDays} onChange={(value) => set("periodDays", value)} error={errors.periodDays} disabled={isSaving} />
        </div>
        <p className="text-xs text-muted-foreground">Ao escolher este plano em uma mensalidade, o valor e a data de fim são preenchidos com estes dados.</p>
      </FormBox>
    </RecordFormPage>
  );
}
