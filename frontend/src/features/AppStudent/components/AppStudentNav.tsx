"use client";

import { ChartNoAxesColumn, Dumbbell, House, MessagesSquare, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/aluno", label: "Início", icon: House },
  { href: "/aluno/treino", label: "Treino", icon: Dumbbell },
  { href: "/aluno/evolucao", label: "Evolução", icon: ChartNoAxesColumn },
  { href: "/aluno/comunidade", label: "Comunidade", icon: MessagesSquare },
  { href: "/aluno/perfil", label: "Perfil", icon: UserRound },
];

export function AppStudentNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Área do aluno" className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto grid h-16 max-w-2xl grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const isCurrent = pathname === href;

          return (
            <li key={href}>
              <Link href={href} aria-current={isCurrent ? "page" : undefined} className={cn("flex h-full flex-col items-center justify-center gap-0.5 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", isCurrent ? "text-foreground" : "text-muted-foreground")}>
                <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition-colors", isCurrent && "bg-brand text-brand-foreground")}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
