"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { paymentTypeService } from "@/features/payment-type/services/paymentTypeService";
import { EMPTY_PAYMENT_TYPE_FORM, type PaymentType, type PaymentTypeFormValues } from "@/features/payment-type/types/paymentTypeTypes";
import { paymentTypeToForm } from "@/features/payment-type/utils/paymentTypeDisplay";
import { toPaymentTypePayload, validatePaymentType, type PaymentTypeFormErrors } from "@/features/payment-type/validators/paymentTypeValidators";
import { ApiError } from "@/lib/api/errors";

interface PaymentTypeFormDialogProps {
  paymentType: PaymentType | null;
  onOpenChange: (open: boolean) => void;
}

export function PaymentTypeFormDialog({ paymentType, onOpenChange }: PaymentTypeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<PaymentTypeFormValues>(paymentType ? paymentTypeToForm(paymentType) : EMPTY_PAYMENT_TYPE_FORM);
  const [errors, setErrors] = useState<PaymentTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = paymentType !== null;

  function set<Key extends keyof PaymentTypeFormValues>(key: Key, value: PaymentTypeFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validatePaymentType(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (paymentType) await paymentTypeService.update(paymentType.id, toPaymentTypePayload(values));
      else await paymentTypeService.store(toPaymentTypePayload(values));

      toast.success(isEdit ? "Forma atualizada." : "Forma criada.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a forma. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar forma" : "Incluir forma"}
      description="Formas de pagamento aceitas pela academia."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="payment-type-name" label="Nome" required placeholder="Ex.: Pix" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <TextAreaField id="payment-type-description" label="Descrição" placeholder="Ex.: Pagamento instantâneo" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="payment-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="payment-type-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
