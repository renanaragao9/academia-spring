"use client";

import { Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { expenseTypeService } from "@/features/expense-type/services/expenseTypeService";
import { EMPTY_EXPENSE_TYPE_FORM, type ExpenseType, type ExpenseTypeFormValues } from "@/features/expense-type/types/expenseTypeTypes";
import { expenseTypeToForm } from "@/features/expense-type/utils/expenseTypeDisplay";
import { toExpenseTypePayload, validateExpenseType, type ExpenseTypeFormErrors } from "@/features/expense-type/validators/expenseTypeValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface ExpenseTypeEditorProps {
  expenseType: ExpenseType | null;
}

export function ExpenseTypeEditor({ expenseType }: ExpenseTypeEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExpenseTypeFormValues>(expenseType ? expenseTypeToForm(expenseType) : EMPTY_EXPENSE_TYPE_FORM);
  const [errors, setErrors] = useState<ExpenseTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const isEdit = expenseType !== null;

  function set<Key extends keyof ExpenseTypeFormValues>(key: Key, value: ExpenseTypeFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateExpenseType(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (expenseType) await expenseTypeService.update(expenseType.id, toExpenseTypePayload(values));
      else await expenseTypeService.store(toExpenseTypePayload(values));

      toast.success(isEdit ? "Tipo atualizado." : "Tipo criado.");
      router.push("/app/tipos-despesa");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o tipo. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar tipo" : "Novo tipo"}
      description="Categorias usadas nas despesas."
      backHref="/app/tipos-despesa"
      backLabel="Tipos de despesa"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do tipo de despesa" icon={Tag}>
        <TextField id="expense-type-name" label="Nome" required placeholder="Ex.: Aluguel" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <TextAreaField id="expense-type-description" label="Descrição" placeholder="Ex.: Contas fixas do mês" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="expense-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="expense-type-active">Ativo</FieldLabel>
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
