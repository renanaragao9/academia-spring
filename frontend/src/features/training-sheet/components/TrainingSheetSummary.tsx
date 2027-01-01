import { ClipboardCheck, ClipboardList, Dumbbell } from "lucide-react";

import { SectionTitle } from "@/components/SectionTitle";
import { SummaryCard } from "@/components/SummaryCard";
import type { FullTrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { sheetOverview } from "@/features/training-sheet/utils/sheetDetail";

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

export function TrainingSheetSummary({ sheets, today }: { sheets: FullTrainingSheet[]; today: string }) {
  if (sheets.length === 0) return null;
  const { current, activeCount } = sheetOverview(sheets, today);

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle icon={Dumbbell} title="Resumo do treino" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard icon={ClipboardCheck} label="Ficha atual" value={current?.name ?? "-"} hint={current?.deadline ?? "Nenhuma ficha ativa"} isLate={current?.isExpired} />
        <SummaryCard
          icon={Dumbbell}
          label="Treinos da ficha atual"
          value={current ? count(current.trainings, "treino", "treinos") : "-"}
          hint={current ? `${count(current.exercises, "exercício", "exercícios")} · ${count(current.series, "série", "séries")}` : "Ative ou monte uma ficha"}
        />
        <SummaryCard icon={ClipboardList} label="Fichas no histórico" value={count(sheets.length, "ficha", "fichas")} hint={activeCount === 0 ? "Nenhuma ativa" : count(activeCount, "ativa", "ativas")} />
      </div>
    </section>
  );
}
