"use client";

import { EllipsisVertical, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { RoleFormDialog } from "@/features/role/components/RoleFormDialog";
import { roleService } from "@/features/role/services/roleService";
import type { Permission, Role } from "@/features/role/types/roleTypes";

interface RolesManagerProps {
  roles: Role[];
  permissions: Permission[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; role: Role };

export function RolesManager({ roles, permissions, canCreate, canUpdate, canDelete, search }: RolesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(roles);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [actionsRole, setActionsRole] = useState<Role | null>(null);

  const drawerOptions = actionsRole
    ? [
        ...(canUpdate ? [{ label: "Editar perfil", icon: Pencil, onSelect: () => open({ kind: "edit", role: actionsRole }) }] : []),
        ...(canDelete ? [{ label: "Apagar perfil", icon: Trash2, destructive: true, onSelect: () => setRoleToDelete(actionsRole) }] : []),
      ]
    : [];

  function open(state: DialogState): void {
    setDialogKey((current) => current + 1);
    setDialog(state);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {search}
        {canCreate && (
          <Button className="ml-auto h-10 w-full px-4 text-sm sm:w-auto" onClick={() => open({ kind: "create" })}>
            <Plus className="size-4" /> Incluir
          </Button>
        )}
      </div>

      {roles.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ShieldCheck} title="Nenhum perfil encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Permissões</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((role) => (
              <TableRow key={role.id}>
                <TableCell className="font-medium">{role.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{role.description ?? "-"}</TableCell>
                <TableCell className="text-muted-foreground">{role.permissionIds.length}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${role.name}`} onClick={() => open({ kind: "edit", role })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${role.name}`} onClick={() => setRoleToDelete(role)}>
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {roles.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((role) => (
              <Card key={role.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{role.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${role.name}`} onClick={() => setActionsRole(role)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Permissões" value={role.permissionIds.length} />
                    <CardStat label="Descrição" value={role.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsRole?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsRole(null)} />

      {dialog && <RoleFormDialog key={dialogKey} role={dialog.kind === "edit" ? dialog.role : null} permissions={permissions} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={roleToDelete?.name ?? null}
        title="Apagar perfil"
        description="Esta ação não pode ser desfeita."
        warning="Quem usa este perfil fica sem permissões até receber outro."
        successMessage="Perfil apagado."
        errorMessage="Não foi possível apagar o perfil."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (roleToDelete) await roleService.remove(roleToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setRoleToDelete(null)}
      />
    </div>
  );
}
