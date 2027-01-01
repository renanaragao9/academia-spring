const SERIES = ["bg-[#d9620f] dark:bg-[#e4731f]", "bg-[#2a78d6] dark:bg-[#3987e5]"];

interface Column {
  key: string;
  label: string;
  values: number[];
}

export function ColumnChart({ title, series, columns, format }: { title: string; series: string[]; columns: Column[]; format: (value: number) => string }) {
  const max = Math.max(1, ...columns.flatMap(({ values }) => values));
  const describe = (column: Column) => `${column.label}: ${column.values.map((value, index) => `${series[index]} ${format(value)}`).join(", ")}`;

  return (
    <div className="flex flex-col gap-3">
      {series.length > 1 && (
        <ul className="flex gap-4 text-xs text-muted-foreground">
          {series.map((name, index) => (
            <li key={name} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-sm ${SERIES[index]}`} aria-hidden="true" /> {name}
            </li>
          ))}
        </ul>
      )}
      <p className="text-right text-xs text-muted-foreground tabular-nums">Maior: {format(max)}</p>
      <div className="flex h-36 items-end gap-1 border-b sm:gap-2" aria-hidden="true">
        {columns.map((column) => (
          <div key={column.key} title={describe(column)} className="flex h-full flex-1 items-end justify-center gap-0.5 rounded-sm hover:bg-muted/50">
            {column.values.map((value, index) => (
              <span key={series[index]} className={`w-full max-w-5 rounded-t-sm ${SERIES[index]}`} style={{ height: `${(value / max) * 100}%` }} />
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-1 text-center text-[11px] text-muted-foreground tabular-nums sm:gap-2" aria-hidden="true">
        {columns.map((column) => (
          <span key={column.key} className="flex-1">
            {column.label}
          </span>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <tbody>
            {columns.map((column) => (
              <tr key={column.key}>
                <td>{describe(column)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
