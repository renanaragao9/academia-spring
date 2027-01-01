import { Check, Repeat, Timer, Weight, type LucideIcon } from "lucide-react";
import Image from "next/image";

import { IconCircle } from "@/components/IconCircle";
import { PhoneFrame } from "@/features/site/components/previews/PreviewFrames";
import { EXERCISES } from "@/features/site/utils/previewExercises";
import { cn } from "@/lib/utils";

const FACTS: [icon: LucideIcon, value: string, label: string][] = [
  [Repeat, "8-10", "Repetições"],
  [Weight, "60 kg", "Carga"],
  [Timer, "1:30", "Descanso"],
];

const SERIES = [1, 2, 3, 4];
const DONE_COUNT = 2;

export function ExercisePreview({ className }: { className?: string }) {
  return (
    <PhoneFrame label="Exemplo do app do aluno: execução do agachamento, carga, séries feitas e contagem do descanso" className={className}>
      <div className="flex flex-col gap-3.5 p-3.5 pt-5">
        <div className="relative aspect-4/3 overflow-hidden rounded-lg border bg-white">
          <Image src={EXERCISES.squat.image} alt="" fill sizes="280px" className="object-contain" />
        </div>
        <div>
          <p className="text-lg leading-tight font-extrabold">{EXERCISES.squat.name}</p>
          <p className="text-sm text-muted-foreground">Quadríceps · Barra</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {FACTS.map(([icon, value, label]) => (
            <span key={label} className="flex flex-col items-center gap-1 rounded-lg border bg-card p-2 text-center">
              <IconCircle icon={icon} className="size-8 [&_svg]:size-4" />
              <span className="leading-tight font-extrabold">{value}</span>
              <span className="text-[11px] text-muted-foreground">{label}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {SERIES.map((number) => (
            <span key={number} className={cn("flex size-9 items-center justify-center rounded-full border-2 text-sm font-extrabold", number <= DONE_COUNT && "border-brand bg-brand text-brand-foreground")}>
              {number <= DONE_COUNT ? <Check className="size-4" strokeWidth={3} /> : number}
            </span>
          ))}
          <span className="ml-auto text-xs font-semibold">2 de 4 séries</span>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg bg-brand px-3 py-2.5 text-brand-foreground">
          <Timer className="size-5" />
          <span className="text-sm font-bold">Descanse</span>
          <span className="ml-auto text-2xl leading-none font-extrabold tabular-nums">0:48</span>
        </div>
      </div>
    </PhoneFrame>
  );
}
