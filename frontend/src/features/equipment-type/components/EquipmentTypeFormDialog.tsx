"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { equipmentTypeService } from "@/features/equipment-type/services/equipmentTypeService";
import { EMPTY_EQUIPMENT_TYPE_FORM, type EquipmentType, type EquipmentTypeFormValues } from "@/features/equipment-type/types/equipmentTypeTypes";
import { equipmentTypeToForm } from "@/features/equipment-type/utils/equipmentTypeDisplay";
import { toEquipmentTypePayload, validateEquipmentType, type EquipmentTypeFormErrors } from "@/features/equipment-type/validators/equipmentTypeValidators";
import { ApiError } from "@/lib/api/errors";

interface EquipmentTypeFormDialogProps {
  equipmentType: EquipmentType | null;
  onOpenChange: (open: boolean) => void;
}

export function EquipmentTypeFormDialog({ equipmentType, onOpenChange }: EquipmentTypeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<EquipmentTypeFormValues>(equipmentType ? equipmentTypeToForm(equipmentType) : EMPTY_EQUIPMENT_TYPE_FORM);
  const [errors, setErrors] = useState<EquipmentTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = equipmentType !== null;

  function set<Key extends keyof EquipmentTypeFormValues>(key: Key, value: EquipmentTypeFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateEquipmentType(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (equipmentType) await equipmentTypeService.update(equipmentType.id, toEquipmentTypePayload(values));
      else await equipmentTypeService.store(toEquipmentTypePayload(values));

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
      description="Equipamentos usados nos exercícios."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="equipment-name" label="Nome" required placeholder="Ex.: Halteres" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <TextAreaField id="equipment-description" label="Descrição" placeholder="Ex.: Pesos livres de mão" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="equipment-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="equipment-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
