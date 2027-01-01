import { Activity } from "lucide-react";

import { PanelFrame } from "@/features/site/components/previews/PreviewFrames";
import { MeasureChart } from "@/features/student/components/StudentEvolution";
import type { MeasureSeries } from "@/features/student/utils/studentInsights";

const SERIES: MeasureSeries[] = [
  {
    id: 1,
    name: "Peso",
    unit: "kg",
    points: [
      { date: "2026-08-10", value: 84.2 },
      { date: "2026-10-05", value: 82.1 },
      { date: "2026-11-30", value: 80.4 },
      { date: "2027-01-11", value: 78.6 },
    ],
  },
  {
    id: 2,
    name: "Braço direito",
    unit: "cm",
    points: [
      { date: "2026-08-10", value: 33.5 },
      { date: "2026-10-05", value: 34.2 },
      { date: "2026-11-30", value: 34.9 },
      { date: "2027-01-11", value: 36 },
    ],
  },
];

export function ProgressPreview({ className }: { className?: string }) {
  return (
    <PanelFrame label="Exemplo da evolução física: gráficos de peso e de medida do braço em quatro avaliações" icon={Activity} title="Evolução física · Diego Alves" className={className}>
      <div className="grid gap-3 sm:grid-cols-2 md:max-lg:grid-cols-1">
        {SERIES.map((item) => (
          <MeasureChart key={item.id} series={item} />
        ))}
      </div>
    </PanelFrame>
  );
}
