"use client";

import { Wrench } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { equipmentTypeService } from "@/features/equipment-type/services/equipmentTypeService";
import { EMPTY_EQUIPMENT_TYPE_FORM, type EquipmentType, type EquipmentTypeFormValues } from "@/features/equipment-type/types/equipmentTypeTypes";
import { equipmentTypeToForm } from "@/features/equipment-type/utils/equipmentTypeDisplay";
import { toEquipmentTypePayload, validateEquipmentType, type EquipmentTypeFormErrors } from "@/features/equipment-type/validators/equipmentTypeValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface EquipmentTypeEditorProps {
  equipmentType: EquipmentType | null;
}

export function EquipmentTypeEditor({ equipmentType }: EquipmentTypeEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<EquipmentTypeFormValues>(equipmentType ? equipmentTypeToForm(equipmentType) : EMPTY_EQUIPMENT_TYPE_FORM);
  const [errors, setErrors] = useState<EquipmentTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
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
      router.push("/app/tipos-equipamento");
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
      description="Equipamentos usados nos exercícios."
      backHref="/app/tipos-equipamento"
      backLabel="Tipos de equipamento"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do equipamento" icon={Wrench}>
        <TextField id="equipment-name" label="Nome" required placeholder="Ex.: Halteres" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <TextAreaField id="equipment-description" label="Descrição" placeholder="Ex.: Pesos livres de mão" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="equipment-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="equipment-active">Ativo</FieldLabel>
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
