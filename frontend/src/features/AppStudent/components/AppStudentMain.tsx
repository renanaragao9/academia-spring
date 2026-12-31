"use client";

import type { ReactNode } from "react";

import { useContentWidth } from "@/features/AppStudent/utils/useContentWidth";
import { cn } from "@/lib/utils";

export function AppStudentMain({ children }: { children: ReactNode }) {
  return <main className={cn("mx-auto w-full flex-1 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]", useContentWidth())}>{children}</main>;
}
