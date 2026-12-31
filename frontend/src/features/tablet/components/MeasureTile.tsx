import { Activity, Minus, Percent, Ruler, TrendingDown, TrendingUp, Weight, type LucideIcon } from "lucide-react";

import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletMeasure } from "@/features/tablet/types/tabletTypes";
import { changeLabel } from "@/features/tablet/utils/tablet";
import { formatDecimal } from "@/lib/numbers";

const UNIT_ICONS: Record<string, LucideIcon> = { kg: Weight, cm: Ruler, m: Ruler, "%": Percent };

export function MeasureTile({ measure, change }: { measure: TabletMeasure; change: number | null }) {
  const ChangeIcon = change === 0 ? Minus : change !== null && change > 0 ? TrendingUp : TrendingDown;

  return (
    <div className="flex items-start gap-4 rounded-xl bg-background p-4">
      <IconCircle icon={UNIT_ICONS[measure.unit?.trim().toLowerCase() ?? ""] ?? Activity} />
      <div className="min-w-0">
        <dt className="font-medium text-foreground/75 wrap-break-word">{measure.name}</dt>
        <dd className="text-3xl leading-tight font-extrabold wrap-anywhere">
          {formatDecimal(measure.value)} {measure.unit && <span className="text-xl font-bold">{measure.unit}</span>}
        </dd>
        {change !== null && (
          <dd className="flex items-center gap-2 font-medium">
            <ChangeIcon className="size-5 shrink-0 text-brand" aria-hidden="true" /> {changeLabel(change, measure.unit)}
          </dd>
        )}
      </div>
    </div>
  );
}
