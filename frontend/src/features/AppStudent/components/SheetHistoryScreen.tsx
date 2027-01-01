"use client";

import { ChevronDown, ClipboardList, History } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { ScreenTitle } from "@/features/AppStudent/components/ScreenTitle";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletSheet } from "@/features/tablet/types/tabletTypes";
import { seriesCount } from "@/features/tablet/utils/tablet";
import { formatPeriod } from "@/lib/dates";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";

function SheetCard({ sheet }: { sheet: TabletSheet }) {
  return (
    <li className="rounded-xl border bg-card">
      <details className="group">
        <summary data-track="Abrir ficha anterior" className="flex cursor-pointer list-none items-center gap-4 rounded-xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <IconCircle icon={ClipboardList} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-lg leading-tight font-bold wrap-anywhere">{sheet.name}</span>
            <span className="text-sm text-muted-foreground">{sheet.startDate || sheet.endDate ? formatPeriod(sheet.startDate, sheet.endDate) : plural(sheet.divisions.length, "treino")}</span>
          </span>
          <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="flex flex-col gap-4 border-t p-4">
          {sheet.divisions.length === 0 && <p className="text-sm text-muted-foreground">Ficha sem exercícios.</p>}
          {sheet.divisions.map((division) => (
            <section key={division.id} className="flex flex-col gap-2">
              <h2 className="font-bold wrap-anywhere">{division.name}</h2>
              <ul className="flex flex-col divide-y">
                {division.exercises.map((exercise) => (
                  <li key={exercise.id} className="py-2 first:pt-0 last:pb-0">
                    <p className="font-semibold wrap-anywhere">{exercise.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {plural(seriesCount(exercise), "série")} de {exercise.repetitions}
                      {exercise.load !== null && ` · ${formatDecimal(exercise.load)} kg`}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </li>
  );
}

export function SheetHistoryScreen() {
  const { pastSheets } = useAppStudent();

  return (
    <div className="flex flex-col gap-5">
      <ScreenTitle icon={History} title="Fichas anteriores" subtitle="Treinos que você já fez antes da ficha atual." />
      {pastSheets.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nenhuma ficha anterior" />
      ) : (
        <ul className="flex flex-col gap-3">
          {pastSheets.map((sheet) => (
            <SheetCard key={sheet.id} sheet={sheet} />
          ))}
        </ul>
      )}
    </div>
  );
}
