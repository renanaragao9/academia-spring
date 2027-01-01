"use client";

import { Users, EllipsisVertical, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { PhotoZoom } from "@/components/PhotoZoom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { userService } from "@/features/user/services/userService";
import type { RoleOption, UserRecord } from "@/features/user/types/userTypes";
import { formatLastLogin, isUserActive, roleName } from "@/features/user/utils/userDisplay";

interface UsersManagerProps {
  users: UserRecord[];
  roles: RoleOption[];
  currentUserId: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function UsersManager({ users, roles, currentUserId, canCreate, canUpdate, canDelete, search }: UsersManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(users);
  const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);
  const [actionsUser, setActionsUser] = useState<UserRecord | null>(null);

  const editHref = (user: UserRecord) => `/app/usuarios/${user.id}/editar`;

  const drawerOptions = actionsUser
    ? [
        ...(canUpdate ? [{ label: "Editar usuário", icon: Pencil, onSelect: () => router.push(editHref(actionsUser)) }] : []),
        ...(canDelete && actionsUser.id !== currentUserId ? [{ label: "Apagar usuário", icon: Trash2, destructive: true, onSelect: () => setUserToDelete(actionsUser) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/usuarios/novo">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {users.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={Users} title="Nenhum usuário encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Último acesso</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <PhotoZoom name={user.name} imagePath={user.imagePath}><UserAvatar name={user.name} imagePath={user.imagePath} className="size-9" /></PhotoZoom>
                    {user.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{user.email}</TableCell>
                <TableCell className="text-muted-foreground">{user.isSuperAdmin ? "Super admin" : roleName(roles, user.roleId)}</TableCell>
                <TableCell className="text-muted-foreground">{formatLastLogin(user.lastLoginAt)}</TableCell>
                <TableCell>
                  <Badge variant={isUserActive(user) ? "default" : "secondary"}>{isUserActive(user) ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={editHref(user)} aria-label={`Editar ${user.name}`}>
                          <Pencil />
                        </Link>
                      </Button>
                    )}
                    {canDelete && user.id !== currentUserId && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${user.name}`} onClick={() => setUserToDelete(user)}>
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

      {users.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((user) => (
              <Card key={user.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <PhotoZoom name={user.name} imagePath={user.imagePath}><UserAvatar name={user.name} imagePath={user.imagePath} className="size-10" /></PhotoZoom>
                      <p className="min-w-0 truncate font-semibold">{user.name}</p>
                    </div>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${user.name}`} onClick={() => setActionsUser(user)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={<Badge variant={isUserActive(user) ? "default" : "secondary"}>{isUserActive(user) ? "Sim" : "Não"}</Badge>} />
                    <CardStat label="E-mail" value={user.email} />
                    <CardStat label="Perfil" value={user.isSuperAdmin ? "Super admin" : roleName(roles, user.roleId)} />
                    <CardStat label="Último acesso" value={formatLastLogin(user.lastLoginAt)} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsUser?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsUser(null)} />

      <DeleteDialog
        name={userToDelete?.name ?? null}
        title="Apagar usuário"
        description="Esta ação não pode ser desfeita."
        warning="O usuário perde o acesso. Fichas, avaliações e despesas que ele registrou continuam guardadas. Para só suspender o acesso, desative o usuário."
        successMessage="Usuário apagado."
        errorMessage="Não foi possível apagar o usuário."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (userToDelete) await userService.remove(userToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setUserToDelete(null)}
      />
    </div>
  );
}
