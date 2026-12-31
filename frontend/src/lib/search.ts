export const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function filterByName<T extends { name: string }>(items: readonly T[], query: string): T[] {
  const term = normalize(query.trim());

  return items.filter((item) => normalize(item.name).includes(term));
}
