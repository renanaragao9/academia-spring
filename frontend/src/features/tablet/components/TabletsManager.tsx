"use client";

import { Loader2, Power, Tablet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextField } from "@/components/FormFields";
import { FormBox } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { formatStudentDate } from "@/features/student/utils/studentDisplay";
import { tabletDeviceService } from "@/features/tablet/services/tabletService";
import type { TabletDevice } from "@/features/tablet/types/tabletTypes";
import { ApiError } from "@/lib/api/errors";

interface TabletsManagerProps {
  tablets: TabletDevice[];
  canCreate: boolean;
  canDelete: boolean;
}

const stamp = (value: string) => `${formatStudentDate(value)} às ${value.slice(11, 16)}`;

export function TabletsManager({ tablets, canCreate, canDelete }: TabletsManagerProps) {
  const router = useRouter();
  const [name, setName] = useState("Totem da recepção");
  const [leavesAccount, setLeavesAccount] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isActivating, setIsActivating] = useState(false);
  const [removing, setRemoving] = useState<TabletDevice | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!name.trim()) {
      setError("Informe um nome para o aparelho.");
      return;
    }

    setError(null);
    setIsActivating(true);
    try {
      await tabletDeviceService.activate(name.trim(), !leavesAccount);
      window.location.replace("/totem");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Não foi possível ativar o aparelho. Tente novamente.");
      setIsActivating(false);
    }
  }

  return (
    <>
      {canCreate && (
        <form onSubmit={handleSubmit} noValidate>
          <FormBox title="Ativar este aparelho" icon={Power} tour="tablet-activate">
            <p className="text-sm text-muted-foreground">Abra esta página no próprio totem e ative. O aluno entra com o código e a data de nascimento.</p>
            <TextField id="tablet-name" label="Nome do aparelho" maxLength={80} className="max-w-md" value={name} onChange={setName} disabled={isActivating} />
            <Field orientation="horizontal" className="w-fit">
              <Switch id="tablet-leave" checked={leavesAccount} onCheckedChange={setLeavesAccount} disabled={isActivating} />
              <FieldLabel htmlFor="tablet-leave">Sair da minha conta neste aparelho</FieldLabel>
            </Field>
            <p className="text-xs text-muted-foreground">Deixe ligado em totem usado por alunos: assim ninguém abre o painel por ele.</p>
            {error && <FormErrorAlert message={error} />}
            <Button type="submit" className="self-start" disabled={isActivating}>
              {isActivating ? <Loader2 className="animate-spin" /> : <Tablet />} Ativar e abrir
            </Button>
          </FormBox>
        </form>
      )}

      <FormBox title="Aparelhos ativos" icon={Tablet} tour="tablet-list">
        {tablets.length === 0 ? (
          <EmptyState icon={Tablet} title="Nenhum aparelho ativo" size="compact" />
        ) : (
          <ul className="flex flex-col divide-y">
            {tablets.map((tablet) => (
              <li key={tablet.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium wrap-anywhere">{tablet.name}</p>
                  <p className="text-sm text-muted-foreground">{tablet.lastUsedAt ? `Último uso em ${stamp(tablet.lastUsedAt)}` : `Ativado em ${stamp(tablet.createdAt)}`}</p>
                </div>
                {canDelete && (
                  <Button type="button" variant="destructive" size="sm" onClick={() => setRemoving(tablet)}>
                    <Power /> Desativar
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </FormBox>

      <DeleteDialog
        name={removing?.name ?? null}
        title="Desativar aparelho"
        description="Para usar de novo, será preciso ativar outra vez."
        warning="Os alunos deixam de entrar por este aparelho."
        successMessage="Aparelho desativado."
        errorMessage="Não foi possível desativar o aparelho."
        confirmLabel="Desativar"
        icon={Power}
        onConfirm={async () => {
          if (removing) await tabletDeviceService.remove(removing.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setRemoving(null)}
      />
    </>
  );
}
