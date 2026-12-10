export function can(permissions: readonly string[], permission?: string): boolean {
  return permission === undefined || permissions.includes(permission);
}
