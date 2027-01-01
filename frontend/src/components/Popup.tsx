"use client";

import { Bell, CircleCheck, CircleX, TriangleAlert, X, type LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TONES = {
  success: { icon: CircleCheck, border: "border-l-brand", circle: "bg-brand/15 text-brand" },
  error: { icon: CircleX, border: "border-l-destructive", circle: "bg-destructive/15 text-destructive" },
  warning: { icon: TriangleAlert, border: "border-l-amber-500", circle: "bg-amber-500/15 text-amber-500" },
  info: { icon: Bell, border: "border-l-brand", circle: "bg-brand/15 text-brand" },
};

export type PopupTone = keyof typeof TONES;

export interface PopupContent {
  description?: string;
  icon?: LucideIcon;
  action?: { label: string; onClick: () => void };
}

interface PopupProps extends PopupContent {
  tone: PopupTone;
  title: string;
  onClose: () => void;
}

export function Popup({ tone, title, description, icon, action, onClose }: PopupProps) {
  const style = TONES[tone];

  return (
    <div className={cn("flex h-full w-(--width) items-center gap-3 overflow-hidden rounded-xl border border-l-6 bg-popover py-3 pr-2 pl-4 text-popover-foreground shadow-2xl", style.border)}>
      <IconCircle icon={icon ?? style.icon} className={cn("size-10 [&_svg]:size-5", style.circle)} />
      <div className="min-w-0 flex-1">
        <p className="leading-snug font-semibold wrap-break-word">{title}</p>
        {description && <p className="text-sm text-muted-foreground wrap-break-word">{description}</p>}
      </div>
      {action && (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            action.onClick();
            onClose();
          }}
        >
          {action.label}
        </Button>
      )}
      <button type="button" aria-label="Fechar aviso" title="Fechar aviso" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center self-start rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
