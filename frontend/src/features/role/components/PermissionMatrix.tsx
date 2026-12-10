"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { ACTIONS, ACTION_LABELS, RESOURCE_LABELS } from "@/features/role/constants/permissionLabels";
import type { Permission } from "@/features/role/types/roleTypes";
import { groupPermissions, sectionRows, toggleIds } from "@/features/role/utils/roleDisplay";

interface PermissionMatrixProps {
  permissions: Permission[];
  value: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
}

const GRID = "grid grid-cols-[minmax(0,1fr)_repeat(5,3.5rem)] items-center gap-2 px-4";

export function PermissionMatrix({ permissions, value, onChange, disabled }: PermissionMatrixProps) {
  const sections = sectionRows(groupPermissions(permissions));

  if (sections.length === 0) return <p className="rounded-sm border p-3 text-sm text-muted-foreground">Você não tem acesso à lista de permissões.</p>;

  return (
    <div className="flex flex-col gap-4">
      {sections.map((section) => {
        const sectionIds = section.rows.flatMap((row) => ACTIONS.flatMap((action) => (row.byAction[action] ? [row.byAction[action].id] : [])));
        const selected = sectionIds.filter((id) => value.includes(id)).length;

        return (
          <div key={section.title} className="overflow-hidden rounded-sm border">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/50 px-4 py-3">
              <div className="flex flex-col">
                <h4 className="text-sm font-semibold">{section.title}</h4>
                <p className="text-xs text-muted-foreground">{section.description}</p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
                <Checkbox
                  aria-label={`Marcar tudo em ${section.title}`}
                  checked={selected === sectionIds.length}
                  onCheckedChange={(checked) => onChange(toggleIds(value, sectionIds, checked === true))}
                  disabled={disabled}
                />
                {selected}/{sectionIds.length}
              </label>
            </div>
            <div className={`${GRID} border-b py-2 text-xs font-semibold text-muted-foreground`}>
              <span>Recurso</span>
              {ACTIONS.map((action) => (
                <span key={action} className="text-center">
                  {ACTION_LABELS[action]}
                </span>
              ))}
              <span className="text-center">Tudo</span>
            </div>
            <div className="divide-y">
              {section.rows.map((row) => {
                const ids = ACTIONS.flatMap((action) => (row.byAction[action] ? [row.byAction[action].id] : []));
                const allChecked = ids.length > 0 && ids.every((id) => value.includes(id));
                const label = RESOURCE_LABELS[row.resource] ?? row.resource;

                return (
                  <div key={row.resource} className={`${GRID} py-2.5 text-sm`}>
                    <span className="truncate">{label}</span>
                    {ACTIONS.map((action) => {
                      const permission = row.byAction[action];

                      return (
                        <span key={action} className="flex justify-center">
                          {permission && (
                            <Checkbox
                              aria-label={`${ACTION_LABELS[action]} ${label}`}
                              checked={value.includes(permission.id)}
                              onCheckedChange={(checked) => onChange(toggleIds(value, [permission.id], checked === true))}
                              disabled={disabled}
                            />
                          )}
                        </span>
                      );
                    })}
                    <span className="flex justify-center">
                      <Checkbox aria-label={`Tudo em ${label}`} checked={allChecked} onCheckedChange={(checked) => onChange(toggleIds(value, ids, checked === true))} disabled={disabled} />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
