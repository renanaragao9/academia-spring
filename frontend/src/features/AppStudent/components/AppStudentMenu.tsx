"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AppStudentBrand } from "@/features/AppStudent/components/AppStudentBrand";
import { MENU_ITEMS } from "@/features/AppStudent/constants/navigation";
import { cn } from "@/lib/utils";

export function AppStudentMenu() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="size-11 rounded-full" aria-label="Abrir menu" data-track="Abrir menu">
          <Menu className="size-6" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} aria-describedby={undefined} className="gap-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <SheetHeader className="flex-row items-center justify-between border-b">
          <SheetTitle className="min-w-0">
            <AppStudentBrand />
          </SheetTitle>
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="icon" className="size-11 rounded-full" aria-label="Fechar menu">
              <X className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        </SheetHeader>
        <nav aria-label="Menu do aluno" className="overflow-y-auto p-2">
          <ul className="flex flex-col gap-1">
            {MENU_ITEMS.map(({ href, label, icon: Icon }) => {
              const isCurrent = pathname === href;

              return (
                <li key={href}>
                  <Link href={href} onClick={() => setIsOpen(false)} aria-current={isCurrent ? "page" : undefined} className={cn("flex h-12 items-center gap-3 rounded-xl px-3 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", isCurrent ? "bg-brand text-brand-foreground" : "hover:bg-muted")}>
                    <Icon className="size-5" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
