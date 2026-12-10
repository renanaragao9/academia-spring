"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { expenseService } from "@/features/expense/services/expenseService";
import { EMPTY_EXPENSE_FORM, EXPENSE_KINDS, EXPENSE_STATUSES, type Expense, type ExpenseFormValues, type Option } from "@/features/expense/types/expenseTypes";
import { expenseToForm } from "@/features/expense/utils/expenseDisplay";
import { toExpensePayload, validateExpense, type ExpenseFormErrors } from "@/features/expense/validators/expenseValidators";
import { ApiError } from "@/lib/api/errors";

interface ExpenseFormDialogProps {
  expense: Expense | null;
  expenseTypes: Option[];
  onOpenChange: (open: boolean) => void;
}

export function ExpenseFormDialog({ expense, expenseTypes, onOpenChange }: ExpenseFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExpenseFormValues>(expense ? expenseToForm(expense) : EMPTY_EXPENSE_FORM);
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = expense !== null;

  function set<Key extends keyof ExpenseFormValues>(key: Key, value: ExpenseFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateExpense(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (expense) await expenseService.update(expense.id, toExpensePayload(values));
      else await expenseService.store(toExpensePayload(values));

      toast.success(isEdit ? "Despesa atualizada." : "Despesa criada.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ expenseTypeId: caught.firstError("expenseTypeId"), dateMaturity: caught.firstError("dateMaturity"), totalAmount: caught.firstError("totalAmount") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a despesa. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  const typeChoices = expenseTypes.map((option) => ({ value: String(option.id), label: option.name }));

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar despesa" : "Incluir despesa"}
      description="Contas a pagar da academia."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <ChoiceSelect id="expense-type" label="Tipo de despesa" choices={typeChoices} value={values.expenseTypeId} onChange={(value) => set("expenseTypeId", value)} error={errors.expenseTypeId} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ChoiceSelect id="expense-kind" label="Natureza" choices={EXPENSE_KINDS} value={values.type} onChange={(value) => set("type", value)} disabled={isSaving} />
        <ChoiceSelect id="expense-status" label="Situação" choices={EXPENSE_STATUSES} value={values.status} onChange={(value) => set("status", value)} disabled={isSaving} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="expense-amount" label="Valor (R$)" required placeholder="Ex.: 1.500,00" value={values.totalAmount} onChange={(value) => set("totalAmount", value)} error={errors.totalAmount} disabled={isSaving} />
        <DateField id="expense-maturity" label="Vencimento" required value={values.dateMaturity} onChange={(value) => set("dateMaturity", value)} error={errors.dateMaturity} disabled={isSaving} />
      </div>
      <TextAreaField id="expense-description" label="Descrição" placeholder="Ex.: Aluguel de junho" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
    </RecordFormDialog>
  );
}
