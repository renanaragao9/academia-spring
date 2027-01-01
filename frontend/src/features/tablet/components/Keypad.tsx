import { Hint } from "@/components/ui/tooltip";
import { Delete } from "lucide-react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const KEY_CLASS = "flex h-[clamp(3rem,10dvh,5rem)] cursor-pointer items-center justify-center rounded-lg bg-card text-3xl font-bold outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-95 active:bg-muted disabled:opacity-50";

interface KeypadProps {
  disabled: boolean;
  onDigit: (digit: string) => void;
  onErase: () => void;
  onClear: () => void;
}

export function Keypad({ disabled, onDigit, onErase, onClear }: KeypadProps) {
  return (
    <div role="group" aria-label="Teclado numérico" className="grid grid-cols-3 gap-3">
      {KEYS.map((digit) => (
        <button key={digit} type="button" disabled={disabled} onClick={() => onDigit(digit)} className={KEY_CLASS}>
          {digit}
        </button>
      ))}
      <button type="button" disabled={disabled} onClick={onClear} className={`${KEY_CLASS} text-lg`}>
        Limpar
      </button>
      <button type="button" disabled={disabled} onClick={() => onDigit("0")} className={KEY_CLASS}>
        0
      </button>
      <Hint label="Apagar">
        <button type="button" disabled={disabled} onClick={onErase} aria-label="Apagar" className={KEY_CLASS}>
          <Delete className="size-8" aria-hidden="true" />
        </button>
      </Hint>
    </div>
  );
}
