import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ItemActionsProps {
  name: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (step: -1 | 1) => void;
  onRemove?: () => void;
}

export function ItemActions({ name, index, count, disabled, onMove, onRemove }: ItemActionsProps) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Subir ${name}`} title="Subir" disabled={disabled || index === 0} onClick={() => onMove(-1)}>
        <ArrowUp />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Descer ${name}`} title="Descer" disabled={disabled || index === count - 1} onClick={() => onMove(1)}>
        <ArrowDown />
      </Button>
      {onRemove && (
        <Button type="button" variant="ghost" size="icon-sm" className="text-destructive" aria-label={`Remover ${name}`} title="Remover" disabled={disabled} onClick={onRemove}>
          <Trash2 />
        </Button>
      )}
    </div>
  );
}
