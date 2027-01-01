import { Bold, Code, Italic, List, Quote, Strikethrough } from "lucide-react";
import { Hint } from "@/components/ui/tooltip";

const ACTIONS = [
  { label: "Negrito (Ctrl+B)", icon: Bold, mark: "**", isBlock: false },
  { label: "Itálico (Ctrl+I)", icon: Italic, mark: "*", isBlock: false },
  { label: "Tachado", icon: Strikethrough, mark: "~~", isBlock: false },
  { label: "Código", icon: Code, mark: "`", isBlock: false },
  { label: "Lista", icon: List, mark: "- ", isBlock: true },
  { label: "Citação", icon: Quote, mark: "> ", isBlock: true },
];

export function FormatBar({ onFormat }: { onFormat: (mark: string, isBlock: boolean) => void }) {
  return (
    <div role="toolbar" aria-label="Formatação" className="flex w-fit items-center gap-0.5 rounded-xl border bg-card p-0.5">
      {ACTIONS.map(({ label, icon: Icon, mark, isBlock }) => (
        <Hint key={label} label={label}>
          <button type="button" aria-label={label} onMouseDown={(event) => event.preventDefault()} onClick={() => onFormat(mark, isBlock)} className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
            <Icon className="size-4" />
          </button>
        </Hint>
      ))}
    </div>
  );
}
