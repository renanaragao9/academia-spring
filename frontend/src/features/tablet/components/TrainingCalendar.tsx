import { Check } from "lucide-react";

import { shortDate } from "@/features/student/utils/studentInsights";
import { trainingWeeks, WEEKDAYS } from "@/features/tablet/utils/tablet";
import { cn } from "@/lib/utils";

const CALENDAR_WEEKS = 4;

export function TrainingCalendar({ checkIns, today }: { checkIns: readonly string[]; today: string }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-2">
      <div className="grid grid-cols-7 text-center font-bold text-foreground/75" aria-hidden="true">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ol className="grid grid-cols-7 justify-items-center gap-y-2">
        {trainingWeeks(checkIns, today, CALENDAR_WEEKS).map((day) => (
          <li
            key={day.date}
            aria-label={`${shortDate(day.date)}${day.isDone ? ", treinou" : ""}${day.isToday ? ", hoje" : ""}`}
            className={cn("flex size-10 items-center justify-center rounded-full border-2 border-transparent text-lg font-bold tabular-nums", day.isDone ? "bg-brand text-brand-foreground" : day.isFuture ? "text-foreground/40" : "bg-background text-foreground/75", day.isToday && !day.isDone && "border-brand text-foreground")}
          >
            {day.isDone ? <Check className="size-6" strokeWidth={3} aria-hidden="true" /> : Number(day.date.slice(8))}
          </li>
        ))}
      </ol>
    </div>
  );
}
