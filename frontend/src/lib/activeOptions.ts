export function activeOptions<T extends { id: number; isActive?: boolean }>(options: readonly T[], ...keptIds: readonly string[]): T[] {
  return options.filter(({ id, isActive }) => isActive !== false || keptIds.includes(String(id)));
}
