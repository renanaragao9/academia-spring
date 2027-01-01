import { Check, Dumbbell } from "lucide-react";
import Image from "next/image";

import { IconCircle } from "@/components/IconCircle";
import { PhoneFrame } from "@/features/site/components/previews/PreviewFrames";
import { EXERCISES } from "@/features/site/utils/previewExercises";
import { cn } from "@/lib/utils";

const DIVISIONS = ["Treino A", "Treino B", "Treino C"];

const ROWS = [
  { ...EXERCISES.bench, detail: "4 séries de 8-10 · 40 kg", isDone: true },
  { ...EXERCISES.fly, detail: "3 séries de 12 · 14 kg", isDone: false },
  { ...EXERCISES.triceps, detail: "3 séries de 12 · 25 kg", isDone: false },
];

export function WorkoutPreview({ className }: { className?: string }) {
  return (
    <PhoneFrame label="Exemplo do app do aluno: treino do dia com os exercícios e o que já foi feito" className={className}>
      <div className="flex flex-col gap-3 p-3.5 pt-5">
        <div className="flex items-center gap-2.5">
          <IconCircle icon={Dumbbell} className="size-9 [&_svg]:size-4" />
          <span className="leading-tight font-extrabold">Hipertrofia</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {DIVISIONS.map((name, index) => (
            <span key={name} className={cn("rounded-md border px-1 py-2 text-center text-xs font-bold", index === 0 ? "border-brand bg-brand text-brand-foreground" : "bg-card")}>
              {name}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold">1 de 3 exercícios feito</span>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span className="block h-full w-1/3 rounded-full bg-brand" />
          </span>
        </div>
        {ROWS.map(({ name, image, detail, isDone }, index) => (
          <div key={name} className={cn("flex items-center gap-2.5 rounded-lg border bg-card p-2", isDone && "border-brand")}>
            <span className="relative shrink-0">
              <Image src={image} alt="" width={56} height={56} className="size-12 rounded-md border bg-white object-contain" />
              <span className="absolute -top-1.5 -left-1.5 flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-extrabold text-brand-foreground">{isDone ? <Check className="size-3" strokeWidth={3} /> : index + 1}</span>
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm leading-tight font-bold">{name}</span>
              <span className="truncate text-xs text-muted-foreground">{detail}</span>
            </span>
          </div>
        ))}
      </div>
    </PhoneFrame>
  );
}
