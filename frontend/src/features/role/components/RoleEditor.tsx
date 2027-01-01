"use client";

import { ListChecks, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { PermissionMatrix } from "@/features/role/components/PermissionMatrix";
import { roleService } from "@/features/role/services/roleService";
import { EMPTY_ROLE_FORM, type Permission, type Role, type RoleFormValues } from "@/features/role/types/roleTypes";
import { roleToForm } from "@/features/role/utils/roleDisplay";
import { toRolePayload, validateRole, type RoleFormErrors } from "@/features/role/validators/roleValidators";
import { ApiError } from "@/lib/api/errors";
import { plural } from "@/lib/plural";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface RoleEditorProps {
  role: Role | null;
  permissions: Permission[];
}

export function RoleEditor({ role, permissions }: RoleEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<RoleFormValues>(role ? roleToForm(role) : EMPTY_ROLE_FORM);
  const [errors, setErrors] = useState<RoleFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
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
      router.push("/app/perfis");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o perfil. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar perfil" : "Novo perfil"}
      description="Defina o que as pessoas com este perfil podem fazer."
      backHref="/app/perfis"
      backLabel="Perfis"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do perfil" icon={ShieldCheck}>
        <TextField id="role-name" label="Nome" required placeholder="Ex.: Instrutor" value={values.name} onChange={(value) => setValues((current) => ({ ...current, name: value }))} error={errors.name} disabled={isSaving} />
        <TextAreaField id="role-description" label="Descrição" placeholder="Para que serve este perfil" value={values.description} onChange={(value) => setValues((current) => ({ ...current, description: value }))} disabled={isSaving} />
      </FormBox>

      <FormBox title="Permissões" icon={ListChecks}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Marque o que quem tem este perfil pode fazer em cada área.</p>
          <span className="shrink-0 text-xs text-muted-foreground">{plural(values.permissionIds.length, "selecionada")}</span>
        </div>
        <PermissionMatrix permissions={permissions} value={values.permissionIds} onChange={(ids) => setValues((current) => ({ ...current, permissionIds: ids }))} disabled={isSaving} />
      </FormBox>
    </RecordFormPage>
  );
}
