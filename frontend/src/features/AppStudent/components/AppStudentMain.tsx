"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { AppStudentBrand } from "@/features/AppStudent/components/AppStudentBrand";
import { useContentWidth } from "@/features/AppStudent/utils/useContentWidth";
import { cn } from "@/lib/utils";

export function AppStudentMain({ children }: { children: ReactNode }) {
  const width = useContentWidth();
  const hasFooter = usePathname() !== "/aluno/chat";

  return (
    <>
      <main className={cn("mx-auto w-full flex-1 px-4 pt-5", hasFooter ? "pb-8" : "pb-[calc(6rem+env(safe-area-inset-bottom))]", width)}>{children}</main>
      {hasFooter && (
        <footer className="border-t px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
          <div className={cn("mx-auto flex w-full justify-center", width)}>
            <AppStudentBrand />
          </div>
        </footer>
      )}
    </>
  );
}
