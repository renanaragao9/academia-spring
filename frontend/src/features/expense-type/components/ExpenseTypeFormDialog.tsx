"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { expenseTypeService } from "@/features/expense-type/services/expenseTypeService";
import { EMPTY_EXPENSE_TYPE_FORM, type ExpenseType, type ExpenseTypeFormValues } from "@/features/expense-type/types/expenseTypeTypes";
import { expenseTypeToForm } from "@/features/expense-type/utils/expenseTypeDisplay";
import { toExpenseTypePayload, validateExpenseType, type ExpenseTypeFormErrors } from "@/features/expense-type/validators/expenseTypeValidators";
import { ApiError } from "@/lib/api/errors";

interface ExpenseTypeFormDialogProps {
  expenseType: ExpenseType | null;
  onOpenChange: (open: boolean) => void;
}

export function ExpenseTypeFormDialog({ expenseType, onOpenChange }: ExpenseTypeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExpenseTypeFormValues>(expenseType ? expenseTypeToForm(expenseType) : EMPTY_EXPENSE_TYPE_FORM);
  const [errors, setErrors] = useState<ExpenseTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o tipo. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar tipo" : "Incluir tipo"}
      description="Categorias usadas nas despesas."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="expense-type-name" label="Nome" required placeholder="Ex.: Aluguel" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <TextAreaField id="expense-type-description" label="Descrição" placeholder="Ex.: Contas fixas do mês" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="expense-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="expense-type-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
