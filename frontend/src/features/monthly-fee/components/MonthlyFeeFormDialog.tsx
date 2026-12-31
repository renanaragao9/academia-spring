"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { monthlyFeeService } from "@/features/monthly-fee/services/monthlyFeeService";
import { EMPTY_MONTHLY_FEE_FORM, MONTHLY_FEE_STATUSES, type MonthlyFee, type MonthlyFeeFormValues, type MonthlyFeeOptions, type Option } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { monthlyFeeToForm } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { toMonthlyFeePayload, validateMonthlyFee, type MonthlyFeeFormErrors } from "@/features/monthly-fee/validators/monthlyFeeValidators";
import { ApiError } from "@/lib/api/errors";

interface MonthlyFeeFormDialogProps {
  defaultStudentId?: number;
  fee: MonthlyFee | null;
  options: MonthlyFeeOptions;
  onOpenChange: (open: boolean) => void;
}

const toChoices = (options: Option[]) => options.map((option) => ({ value: String(option.id), label: option.name }));

export function MonthlyFeeFormDialog({ fee, options, defaultStudentId, onOpenChange }: MonthlyFeeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<MonthlyFeeFormValues>(fee ? monthlyFeeToForm(fee) : { ...EMPTY_MONTHLY_FEE_FORM, studentId: defaultStudentId ? String(defaultStudentId) : "" });
  const [errors, setErrors] = useState<MonthlyFeeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = fee !== null;

  function set<Key extends keyof MonthlyFeeFormValues>(key: Key, value: MonthlyFeeFormValues[Key]): void {
    setValues((current) => {
      const next = { ...current, [key]: value };
      return key === "status" && value !== "paid" ? { ...next, datePayment: "", amountPaid: "" } : next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateMonthlyFee(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (fee) await monthlyFeeService.update(fee.id, toMonthlyFeePayload(values));
      else await monthlyFeeService.store(toMonthlyFeePayload(values));

      toast.success(isEdit ? "Mensalidade atualizada." : "Mensalidade criada.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ studentId: caught.firstError("studentId"), planTypeId: caught.firstError("planTypeId"), paymentTypeId: caught.firstError("paymentTypeId"), startDate: caught.firstError("startDate") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a mensalidade. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar mensalidade" : "Incluir mensalidade"}
      description="Se o fim e o valor ficarem vazios, saem do plano escolhido. Sem vencimento, vale o início."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <StudentSelect id="fee-student" students={options.students} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ChoiceSelect id="fee-plan" label="Plano" choices={toChoices(options.planTypes)} value={values.planTypeId} onChange={(value) => set("planTypeId", value)} error={errors.planTypeId} disabled={isSaving} />
        <ChoiceSelect id="fee-payment-type" label="Forma de pagamento" choices={toChoices(options.paymentTypes)} value={values.paymentTypeId} onChange={(value) => set("paymentTypeId", value)} error={errors.paymentTypeId} disabled={isSaving} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField id="fee-start" label="Início" required value={values.startDate} onChange={(value) => set("startDate", value)} error={errors.startDate} disabled={isSaving} />
        <DateField id="fee-end" label="Fim" value={values.endDate} onChange={(value) => set("endDate", value)} error={errors.endDate} disabled={isSaving} />
      </div>
      <DateField id="fee-due" label="Vencimento" value={values.dueDate} onChange={(value) => set("dueDate", value)} error={errors.dueDate} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="fee-full" label="Valor (R$)" placeholder="Do plano, se vazio" value={values.fullPayment} onChange={(value) => set("fullPayment", value)} error={errors.fullPayment} disabled={isSaving} />
        <TextField id="fee-discount" label="Desconto (R$)" placeholder="Ex.: 20,00" value={values.discountPayment} onChange={(value) => set("discountPayment", value)} error={errors.discountPayment} disabled={isSaving} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <DateField id="fee-paid-date" label="Data do pagamento" value={values.datePayment} onChange={(value) => set("datePayment", value)} error={errors.datePayment} disabled={isSaving} />
        <TextField id="fee-paid" label="Valor pago (R$)" placeholder="Valor líquido, se vazio" value={values.amountPaid} onChange={(value) => set("amountPaid", value)} error={errors.amountPaid} disabled={isSaving} />
        <ChoiceSelect id="fee-status" label="Situação" choices={MONTHLY_FEE_STATUSES} value={values.status} onChange={(value) => set("status", value)} disabled={isSaving} />
      </div>
    </RecordFormDialog>
  );
}
