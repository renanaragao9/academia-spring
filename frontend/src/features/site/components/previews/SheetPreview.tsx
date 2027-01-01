import { ClipboardList, MessageSquareText } from "lucide-react";
import Image from "next/image";

import { PanelFrame } from "@/features/site/components/previews/PreviewFrames";
import { EXERCISES } from "@/features/site/utils/previewExercises";
import { cn } from "@/lib/utils";

const DIVISIONS = ["Treino A", "Treino B", "Treino C"];

const ROWS = [
  { ...EXERCISES.squat, values: ["4", "8-10", "60 kg", "90 s"] },
  { ...EXERCISES.legPress, values: ["4", "10-12", "120 kg", "90 s"] },
  { ...EXERCISES.legExtension, values: ["3", "12-15", "35 kg", "60 s"] },
];

const FIELDS = ["Séries", "Repetições", "Carga", "Descanso"];

export function SheetPreview({ className }: { className?: string }) {
  return (
    <PanelFrame label="Exemplo da montagem de uma ficha de treino com séries, repetições, carga e descanso" icon={ClipboardList} title="Hipertrofia · Rafael Lima" className={className}>
      <div className="flex gap-1.5">
        {DIVISIONS.map((name, index) => (
          <span key={name} className={cn("rounded-sm border px-3 py-1.5 text-sm font-semibold", index === 1 ? "border-brand bg-brand text-brand-foreground" : "bg-card text-muted-foreground")}>
            {name}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        {ROWS.map(({ name, image, values }) => (
          <div key={name} className="flex items-center gap-3 rounded-sm border bg-card p-2.5">
            <Image src={image} alt="" width={64} height={64} className="size-14 shrink-0 rounded-sm border bg-white object-contain" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{name}</p>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {values.map((value, index) => (
                  <span key={FIELDS[index]} className="min-w-0 rounded-sm bg-muted px-1.5 py-1">
                    <span className="block truncate text-[10px] text-muted-foreground">{FIELDS[index]}</span>
                    <span className="block truncate text-sm leading-tight font-bold tabular-nums">{value}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2.5 rounded-sm border border-brand p-2.5 text-sm">
        <MessageSquareText className="size-4 shrink-0 text-brand" />
        Desça devagar e mantenha os pés firmes.
      </div>
    </PanelFrame>
  );
}
