"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { PermissionMatrix } from "@/features/role/components/PermissionMatrix";
import { roleService } from "@/features/role/services/roleService";
import { EMPTY_ROLE_FORM, type Permission, type Role, type RoleFormValues } from "@/features/role/types/roleTypes";
import { roleToForm } from "@/features/role/utils/roleDisplay";
import { toRolePayload, validateRole, type RoleFormErrors } from "@/features/role/validators/roleValidators";
import { ApiError } from "@/lib/api/errors";

interface RoleFormDialogProps {
  role: Role | null;
  permissions: Permission[];
  onOpenChange: (open: boolean) => void;
}

export function RoleFormDialog({ role, permissions, onOpenChange }: RoleFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<RoleFormValues>(role ? roleToForm(role) : EMPTY_ROLE_FORM);
  const [errors, setErrors] = useState<RoleFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = role !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateRole(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (role) await roleService.update(role.id, toRolePayload(values));
      else await roleService.store(toRolePayload(values));

      toast.success(isEdit ? "Perfil atualizado." : "Perfil criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o perfil. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar perfil" : "Incluir perfil"}
      description="Defina o que as pessoas com este perfil podem fazer."
      submitLabel="Salvar"
      wide
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <section className="flex flex-col gap-4 rounded-sm border p-4">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-semibold">Dados do perfil</h3>
          <p className="text-xs text-muted-foreground">Como este perfil aparece para quem administra a equipe.</p>
        </div>
        <TextField id="role-name" label="Nome" required placeholder="Ex.: Instrutor" value={values.name} onChange={(value) => setValues((current) => ({ ...current, name: value }))} error={errors.name} disabled={isSaving} />
        <TextAreaField id="role-description" label="Descrição" placeholder="Para que serve este perfil" value={values.description} onChange={(value) => setValues((current) => ({ ...current, description: value }))} disabled={isSaving} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold">Permissões</h3>
            <p className="text-xs text-muted-foreground">Marque o que quem tem este perfil pode fazer em cada área.</p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{values.permissionIds.length} selecionadas</span>
        </div>
        <PermissionMatrix permissions={permissions} value={values.permissionIds} onChange={(ids) => setValues((current) => ({ ...current, permissionIds: ids }))} disabled={isSaving} />
      </section>
    </RecordFormDialog>
  );
}
