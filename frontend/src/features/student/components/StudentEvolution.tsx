import { Activity, HeartPulse, Percent, Ruler, TrendingDown, TrendingUp, Weight, type LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { SectionTitle } from "@/components/SectionTitle";
import { Badge } from "@/components/ui/badge";
import { formatMeasure, shortDate, type MeasureSeries } from "@/features/student/utils/studentInsights";

const UNIT_ICONS: Record<string, LucideIcon> = { kg: Weight, g: Weight, m: Ruler, cm: Ruler, mm: Ruler, "%": Percent, bpm: HeartPulse, mmHg: HeartPulse };

function positions({ points }: MeasureSeries) {
  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;

  return points.map((point, index) => ({
    ...point,
    x: points.length === 1 ? 50 : (index / (points.length - 1)) * 100,
    y: range === 0 ? 50 : 90 - ((point.value - min) / range) * 80,
  }));
}

export function MeasureChart({ series }: { series: MeasureSeries }) {
  const points = positions(series);
  const first = points[0];
  const last = points[points.length - 1];
  const change = last.value - first.value;

  return (
    <figure className="flex flex-col gap-4 rounded-sm border bg-card p-4">
      <figcaption className="flex items-center gap-4">
        <IconCircle icon={UNIT_ICONS[series.unit] ?? Activity} className="size-12 [&_svg]:size-5" />
        <div className="min-w-0 flex-1">
          <p className="text-sm wrap-break-word text-muted-foreground">{series.name}</p>
          <p className="text-2xl leading-tight font-bold tabular-nums">{formatMeasure(last.value, series.unit)}</p>
          <p className="text-xs text-muted-foreground">Medido em {shortDate(last.date)}</p>
        </div>
        {points.length > 1 && (
          <Badge variant="secondary" className="self-start tabular-nums">
            {change > 0 && <TrendingUp aria-hidden="true" />}
            {change < 0 && <TrendingDown aria-hidden="true" />}
            {change === 0 ? "Sem mudança" : `${change > 0 ? "+" : ""}${formatMeasure(change, series.unit)}`}
          </Badge>
        )}
      </figcaption>

      {points.length > 1 && (
        <>
          <div className="relative mx-2 h-28" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
              <line x1="0" x2="100" y1="100" y2="100" className="stroke-border" vectorEffect="non-scaling-stroke" />
              <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" strokeWidth="2" className="stroke-brand" vectorEffect="non-scaling-stroke" />
            </svg>
            {points.map((point, index) => (
              <span key={`${point.date}-${index}`} className="group absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center" style={{ left: `${point.x}%`, top: `${point.y}%` }}>
                <span className="size-2.5 rounded-full bg-brand ring-2 ring-card" />
                <span className="pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-sm border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md group-hover:block">
                  <strong>{formatMeasure(point.value, series.unit)}</strong> · {shortDate(point.date)}
                </span>
              </span>
            ))}
          </div>

          <div className="flex justify-between text-xs text-muted-foreground" aria-hidden="true">
            <span>{shortDate(first.date)}</span>
            <span>{shortDate(last.date)}</span>
          </div>
        </>
      )}

      <div className="sr-only">
        <table>
          <caption>{series.name}</caption>
          <thead>
            <tr>
              <th>Data</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point, index) => (
              <tr key={`${point.date}-${index}`}>
                <td>{shortDate(point.date)}</td>
                <td>{formatMeasure(point.value, series.unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function StudentEvolution({ series }: { series: MeasureSeries[] }) {
  if (series.length === 0) return null;
  const hasChart = series.some(({ points }) => points.length > 1);

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle icon={TrendingUp} title="Evolução física" description={hasChart ? "Último valor de cada medida e a mudança desde a primeira avaliação." : "Com a segunda avaliação, cada medida ganha um gráfico de evolução."} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {series.map((item) => (
          <MeasureChart key={`${item.id}-${item.unit}`} series={item} />
        ))}
      </div>
    </section>
  );
}
