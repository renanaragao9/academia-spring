import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const TONES = {
  soft: "bg-brand/15 text-brand",
  solid: "bg-brand text-brand-foreground",
  inverted: "bg-brand-foreground text-brand",
};

const SIZES = {
  md: "size-12 [&_svg]:size-6",
  lg: "size-16 [&_svg]:size-8",
  xl: "size-24 [&_svg]:size-12",
};

interface IconCircleProps {
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  className?: string;
}

export function IconCircle({ icon: Icon, tone = "soft", size = "md", className }: IconCircleProps) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full", TONES[tone], SIZES[size], className)} aria-hidden="true">
      <Icon />
    </span>
  );
}
