"use client";

import { Banknote, CalendarRange, CircleDollarSign, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { monthlyFeeService } from "@/features/monthly-fee/services/monthlyFeeService";
import { EMPTY_MONTHLY_FEE_FORM, MONTHLY_FEE_STATUSES, type MonthlyFee, type MonthlyFeeFormValues, type MonthlyFeeOptions, type Option } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { monthlyFeeToForm, withNetPaid, withPlanAmount, withPlanDates } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { toMonthlyFeePayload, validateMonthlyFee, type MonthlyFeeFormErrors } from "@/features/monthly-fee/validators/monthlyFeeValidators";
import { activeOptions } from "@/lib/activeOptions";
import { ApiError } from "@/lib/api/errors";
import { todayIso } from "@/lib/dates";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useSavingState } from "@/lib/useSavingState";

interface MonthlyFeeEditorProps {
  defaultStudentId?: number;
  fee: MonthlyFee | null;
  options: MonthlyFeeOptions;
  backHref: string;
}

const toChoices = (options: Option[]) => options.map((option) => ({ value: String(option.id), label: option.name }));

export function MonthlyFeeEditor({ fee, options, defaultStudentId, backHref }: MonthlyFeeEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<MonthlyFeeFormValues>(fee ? monthlyFeeToForm(fee) : { ...EMPTY_MONTHLY_FEE_FORM, studentId: defaultStudentId ? String(defaultStudentId) : "" });
  const [errors, setErrors] = useState<MonthlyFeeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const isEdit = fee !== null;
  const isPaid = values.status === "paid";

  function set<Key extends keyof MonthlyFeeFormValues>(key: Key, value: MonthlyFeeFormValues[Key]): void {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === "amountPaid") return next;
      if (key === "planTypeId") return withNetPaid(current, withPlanAmount(withPlanDates(next, options.planTypes, todayIso(new Date())), options.planTypes));
      if (key === "startDate" && value) return withPlanDates(next, options.planTypes, todayIso(new Date()));
      if (key === "status" && value !== "paid") return { ...next, datePayment: "", amountPaid: "" };
      return withNetPaid(current, next);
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
      router.push(backHref);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ studentId: caught.firstError("studentId"), planTypeId: caught.firstError("planTypeId"), paymentTypeId: caught.firstError("paymentTypeId"), startDate: caught.firstError("startDate") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a mensalidade. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar mensalidade" : "Nova mensalidade"}
      description="O plano preenche o valor e calcula o fim a partir do início. Sem vencimento, vale o início."
      backHref={backHref}
      backLabel={backHref.startsWith("/app/alunos/") ? "Aluno" : "Mensalidades"}
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Aluno e plano" icon={UserRound}>
        <StudentSelect id="fee-student" students={options.students} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
        <div className="grid gap-4 sm:grid-cols-2">
          <ChoiceSelect id="fee-plan" label="Plano" choices={toChoices(activeOptions(options.planTypes, values.planTypeId, String(fee?.planTypeId)))} value={values.planTypeId} onChange={(value) => set("planTypeId", value)} error={errors.planTypeId} disabled={isSaving} />
          <ChoiceSelect id="fee-payment-type" label="Forma de pagamento" choices={toChoices(activeOptions(options.paymentTypes, values.paymentTypeId, String(fee?.paymentTypeId)))} value={values.paymentTypeId} onChange={(value) => set("paymentTypeId", value)} error={errors.paymentTypeId} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Período" icon={CalendarRange}>
        <div className="grid gap-4 sm:grid-cols-3">
          <DateField id="fee-start" label="Início" required value={values.startDate} onChange={(value) => set("startDate", value)} error={errors.startDate} disabled={isSaving} />
          <DateField id="fee-end" label="Fim" value={values.endDate} onChange={(value) => set("endDate", value)} error={errors.endDate} disabled={isSaving} />
          <DateField id="fee-due" label="Vencimento" value={values.dueDate} onChange={(value) => set("dueDate", value)} error={errors.dueDate} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Valores" icon={Banknote}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="fee-full" label="Valor (R$)" placeholder="Do plano, se vazio" value={values.fullPayment} onChange={(value) => set("fullPayment", value)} error={errors.fullPayment} disabled={isSaving} />
          <TextField id="fee-discount" label="Desconto (R$)" placeholder="Ex.: 20,00" value={values.discountPayment} onChange={(value) => set("discountPayment", value)} error={errors.discountPayment} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Pagamento" icon={CircleDollarSign}>
        <div className={cn("grid gap-4", isPaid && "sm:grid-cols-3")}>
          <ChoiceSelect id="fee-status" label="Situação" choices={MONTHLY_FEE_STATUSES} value={values.status} onChange={(value) => set("status", value)} disabled={isSaving} />
          {isPaid && <DateField id="fee-paid-date" label="Data do pagamento" value={values.datePayment} onChange={(value) => set("datePayment", value)} error={errors.datePayment} disabled={isSaving} />}
          {isPaid && <TextField id="fee-paid" label="Valor pago (R$)" placeholder="Valor líquido, se vazio" value={values.amountPaid} onChange={(value) => set("amountPaid", value)} error={errors.amountPaid} disabled={isSaving} />}
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
