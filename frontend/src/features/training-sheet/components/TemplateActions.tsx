"use client";

import { BookmarkPlus, ClipboardList, Download, Loader2, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { DivisionFormValues, SheetTemplate, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { fromTemplatePayload, hasContent, toTemplatePayload } from "@/features/training-sheet/utils/sheetTemplate";
import { ApiError } from "@/lib/api/errors";
import { filterByName } from "@/lib/search";
import { toast } from "@/lib/toast";

interface TemplateActionsProps {
  divisions: DivisionFormValues[];
  options: TrainingSheetOptions;
  canSave: boolean;
  canDelete: boolean;
  disabled: boolean;
  onImport: (name: string, divisions: DivisionFormValues[]) => void;
}

function SaveTemplateDialog({ divisions, onClose }: { divisions: DivisionFormValues[]; onClose: () => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    setFormError(null);
    if (!name.trim()) return setError("Informe o nome do modelo.");

    setError(undefined);
    setIsSaving(true);
    try {
      await trainingSheetService.saveTemplate(name.trim(), toTemplatePayload(divisions));
      toast.success("Modelo salvo.");
      onClose();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar o modelo. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog open onOpenChange={(open) => !open && onClose()} title="Salvar como modelo" description="Divisões e exercícios ficam disponíveis para toda a academia." submitLabel="Salvar" isSaving={isSaving} formError={formError} onSubmit={handleSubmit}>
      <TextField id="template-name" label="Nome do modelo" required maxLength={120} placeholder="Ex.: Iniciante ABC" value={name} onChange={setName} error={error} disabled={isSaving} />
    </RecordFormDialog>
  );
}

function ImportTemplateDialog({ options, canDelete, onImport, onClose }: Pick<TemplateActionsProps, "options" | "canDelete" | "onImport"> & { onClose: () => void }) {
  const [templates, setTemplates] = useState<SheetTemplate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<SheetTemplate | null>(null);

  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    trainingSheetService
      .templates()
      .then((loaded) => active && setTemplates(loaded))
      .catch(() => active && setFailed(true));

    return () => {
      active = false;
    };
  }, [version]);

  const visible = filterByName(templates ?? [], query);

  function use(template: SheetTemplate): void {
    const imported = fromTemplatePayload(template.payload, options);
    if (imported.length === 0) {
      toast.error("Esse modelo não tem treinos.");
      return;
    }
    onImport(template.name, imported);
    toast.success("Modelo importado. Ajuste o que quiser antes de salvar.");
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Importar modelo</DialogTitle>
          <DialogDescription>Os treinos do modelo entram na ficha e podem ser editados.</DialogDescription>
        </DialogHeader>

        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar modelo..." aria-label="Buscar modelo" />

        {templates === null && !failed && <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-label="Carregando" />}
        {failed && <p className="text-center text-sm text-destructive">Não foi possível carregar os modelos.</p>}
        {templates !== null && visible.length === 0 && <EmptyState icon={ClipboardList} title={templates.length === 0 ? "Nenhum modelo salvo ainda" : "Nenhum modelo encontrado"} />}

        <ul className="flex flex-col gap-2">
          {visible.map((template) => (
            <li key={template.id} className="flex items-center gap-3 rounded-sm border p-3">
              <ClipboardList className="size-5 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate font-medium">{template.name}</span>
              <Button type="button" size="sm" onClick={() => use(template)}>
                <Download /> Usar
              </Button>
              {canDelete && (
                <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={`Apagar modelo ${template.name}`} onClick={() => setToDelete(template)}>
                  <Trash2 />
                </Button>
              )}
            </li>
          ))}
        </ul>

        <DeleteDialog
          name={toDelete?.name ?? null}
          title="Apagar modelo"
          warning="As fichas já criadas com ele não mudam."
          successMessage="Modelo apagado."
          errorMessage="Não foi possível apagar o modelo."
          onConfirm={async () => {
            if (toDelete) await trainingSheetService.removeTemplate(toDelete.id);
          }}
          onDeleted={() => setVersion((current) => current + 1)}
          onOpenChange={(open) => !open && setToDelete(null)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function TemplateActions({ divisions, options, canSave, canDelete, disabled, onImport }: TemplateActionsProps) {
  const [dialog, setDialog] = useState<"save" | "import" | null>(null);

  return (
    <div className="flex flex-wrap gap-2" data-tour="sheet-templates">
      <Button type="button" variant="outline" size="sm" onClick={() => setDialog("import")} disabled={disabled}>
        <Download className="size-4" /> Importar modelo
      </Button>
      {canSave && (
        <Button type="button" variant="outline" size="sm" onClick={() => setDialog("save")} disabled={disabled || !hasContent(divisions)}>
          <BookmarkPlus className="size-4" /> Salvar como modelo
        </Button>
      )}
      {dialog === "save" && <SaveTemplateDialog divisions={divisions} onClose={() => setDialog(null)} />}
      {dialog === "import" && <ImportTemplateDialog options={options} canDelete={canDelete} onImport={onImport} onClose={() => setDialog(null)} />}
    </div>
  );
}
