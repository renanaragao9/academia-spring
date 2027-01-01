"use client";

import { BookCopy, Dumbbell, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { BackLink } from "@/components/BackLink";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextField } from "@/components/FormFields";
import { PageTitle } from "@/components/PageTitle";
import { FormBox, FormHeading } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { DivisionsEditor } from "@/features/training-sheet/components/DivisionsEditor";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { DivisionFormValues, SheetTemplate, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { fromTemplatePayload, toTemplatePayload } from "@/features/training-sheet/utils/sheetTemplate";
import { newDivision } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { hasErrors, validateTemplate, type TrainingSheetFormErrors } from "@/features/training-sheet/validators/trainingSheetValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

const LIST = "/app/modelos-ficha";
const NO_ERRORS: TrainingSheetFormErrors = { divisionRows: {}, exerciseRows: {} };

export function TemplateEditor({ template, options }: { template: SheetTemplate | null; options: TrainingSheetOptions }) {
  const router = useRouter();
  const [name, setName] = useState(template?.name ?? "");
  const [divisions, setDivisions] = useState<DivisionFormValues[]>(() => (template ? fromTemplatePayload(template.payload, options) : [newDivision()]));
  const [errors, setErrors] = useState<TrainingSheetFormErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateTemplate(name, divisions);
    setErrors(found);
    if (hasErrors(found)) return;

    setIsSaving(true);
    try {
      const payload = toTemplatePayload(divisions);
      if (template) await trainingSheetService.updateTemplate(template.id, name.trim(), payload);
      else await trainingSheetService.saveTemplate(name.trim(), payload);

      toast.success(template ? "Modelo atualizado." : "Modelo criado.");
      router.push(LIST);
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar o modelo. Tente novamente.");
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <BackLink href={LIST} label="Modelos" />
        <PageTitle title={template ? "Editar modelo de ficha" : "Novo modelo de ficha"} />
      </div>

      {formError && <FormErrorAlert message={formError} />}

      <FormBox title="Dados do modelo" icon={BookCopy} tour="template-data">
        <TextField id="template-title" label="Nome do modelo" required maxLength={120} placeholder="Ex.: Iniciante ABC" value={name} onChange={setName} error={errors.name} disabled={isSaving} />
      </FormBox>

      <section className="flex flex-col gap-4" data-tour="sheet-workouts">
        <FormHeading title="Treinos" description="Cada divisão (A, B, C...) tem seus exercícios." icon={Dumbbell} />
        <DivisionsEditor divisions={divisions} options={options} errors={errors} disabled={isSaving} onChange={setDivisions} />
      </section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur" data-tour="form-save">
        <Button type="button" variant="ghost" asChild disabled={isSaving}>
          <Link href={LIST}>Cancelar</Link>
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Salvar modelo
        </Button>
      </div>
    </form>
  );
}
