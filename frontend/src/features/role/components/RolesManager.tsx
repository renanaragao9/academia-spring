"use client";

import { EllipsisVertical, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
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
import { roleService } from "@/features/role/services/roleService";
import type { Role } from "@/features/role/types/roleTypes";

interface RolesManagerProps {
  roles: Role[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function RolesManager({ roles, canCreate, canUpdate, canDelete, search }: RolesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(roles);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [actionsRole, setActionsRole] = useState<Role | null>(null);

  const editHref = (role: Role) => `/app/perfis/${role.id}/editar`;

  const drawerOptions = actionsRole
    ? [
        ...(canUpdate ? [{ label: "Editar perfil", icon: Pencil, onSelect: () => router.push(editHref(actionsRole)) }] : []),
        ...(canDelete ? [{ label: "Apagar perfil", icon: Trash2, destructive: true, onSelect: () => setRoleToDelete(actionsRole) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/perfis/novo">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {roles.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={ShieldCheck} title="Nenhum perfil encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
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
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={editHref(role)} aria-label={`Editar ${role.name}`}>
                          <Pencil />
                        </Link>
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
        <div className="md:hidden" data-tour="list-items">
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
