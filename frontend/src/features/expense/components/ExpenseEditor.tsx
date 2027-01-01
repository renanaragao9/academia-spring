"use client";

import { Banknote, CircleDollarSign, Receipt } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { expenseService } from "@/features/expense/services/expenseService";
import { EMPTY_EXPENSE_FORM, EXPENSE_KINDS, EXPENSE_STATUSES, type Expense, type ExpenseFormValues, type Option } from "@/features/expense/types/expenseTypes";
import { expenseToForm, withPaidAmount } from "@/features/expense/utils/expenseDisplay";
import { toExpensePayload, validateExpense, type ExpenseFormErrors } from "@/features/expense/validators/expenseValidators";
import { activeOptions } from "@/lib/activeOptions";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useSavingState } from "@/lib/useSavingState";

interface ExpenseEditorProps {
  expense: Expense | null;
  expenseTypes: Option[];
}

export function ExpenseEditor({ expense, expenseTypes }: ExpenseEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExpenseFormValues>(expense ? expenseToForm(expense) : EMPTY_EXPENSE_FORM);
  const [errors, setErrors] = useState<ExpenseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const isEdit = expense !== null;
  const isPaid = values.status === "paid";

  function set<Key extends keyof ExpenseFormValues>(key: Key, value: ExpenseFormValues[Key]): void {
    setValues((current) => {
      const next = { ...current, [key]: value };
      return key === "status" || key === "totalAmount" ? withPaidAmount(current, next) : next;
    });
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
      router.push("/app/despesas");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ expenseTypeId: caught.firstError("expenseTypeId"), dateMaturity: caught.firstError("dateMaturity"), totalAmount: caught.firstError("totalAmount"), datePayment: caught.firstError("datePayment"), amountPaid: caught.firstError("amountPaid") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a despesa. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  const typeChoices = activeOptions(expenseTypes, values.expenseTypeId, String(expense?.expenseTypeId)).map((option) => ({ value: String(option.id), label: option.name }));

  return (
    <RecordFormPage
      title={isEdit ? "Editar despesa" : "Nova despesa"}
      description="Contas a pagar da academia."
      backHref="/app/despesas"
      backLabel="Despesas"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados da despesa" icon={Receipt}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ChoiceSelect id="expense-type" label="Tipo de despesa" choices={typeChoices} value={values.expenseTypeId} onChange={(value) => set("expenseTypeId", value)} error={errors.expenseTypeId} disabled={isSaving} />
          <ChoiceSelect id="expense-kind" label="Natureza" choices={EXPENSE_KINDS} value={values.type} onChange={(value) => set("type", value)} disabled={isSaving} />
        </div>
        <TextAreaField id="expense-description" label="Descrição" placeholder="Ex.: Aluguel de junho" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      </FormBox>

      <FormBox title="Valor e vencimento" icon={Banknote}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="expense-amount" label="Valor (R$)" required placeholder="Ex.: 1.500,00" value={values.totalAmount} onChange={(value) => set("totalAmount", value)} error={errors.totalAmount} disabled={isSaving} />
          <DateField id="expense-maturity" label="Vencimento" required value={values.dateMaturity} onChange={(value) => set("dateMaturity", value)} error={errors.dateMaturity} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Pagamento" icon={CircleDollarSign}>
        <div className={cn("grid gap-4", isPaid && "sm:grid-cols-3")}>
          <ChoiceSelect id="expense-status" label="Situação" choices={EXPENSE_STATUSES} value={values.status} onChange={(value) => set("status", value)} disabled={isSaving} />
          {isPaid && <DateField id="expense-paid-date" label="Data do pagamento" value={values.datePayment} onChange={(value) => set("datePayment", value)} error={errors.datePayment} disabled={isSaving} />}
          {isPaid && <TextField id="expense-paid" label="Valor pago (R$)" placeholder="Valor da despesa, se vazio" value={values.amountPaid} onChange={(value) => set("amountPaid", value)} error={errors.amountPaid} disabled={isSaving} />}
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
