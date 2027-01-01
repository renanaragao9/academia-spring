interface Chip {
  id: number;
  name: string;
  value: string;
}

export function ChipList({ chips, label, empty }: { chips: readonly Chip[]; label: string; empty: string }) {
  if (chips.length === 0) return <span className="text-sm text-muted-foreground">{empty}</span>;

  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={label}>
      {chips.map(({ id, name, value }) => (
        <li key={id} className="rounded-full border bg-muted/30 px-2.5 py-0.5 text-xs text-muted-foreground">
          {name} <strong className="font-semibold whitespace-nowrap text-foreground">{value}</strong>
        </li>
      ))}
    </ul>
  );
}
