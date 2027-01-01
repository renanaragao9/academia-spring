import { Zap } from "lucide-react";
import Link from "next/link";

import { IconCircle } from "@/components/IconCircle";
import { SectionTitle } from "@/components/SectionTitle";
import { ChatUnreadBadge } from "@/features/panel/components/ChatUnreadBadge";
import { CHAT_ROUTE, type NavItem } from "@/features/panel/constants/navigation";

export function Shortcuts({ items }: { items: readonly NavItem[] }) {
  return (
    <nav aria-label="Atalhos" className="flex flex-col gap-3" data-tour="overview-shortcuts">
      <SectionTitle icon={Zap} title="Atalhos" />
      <ul className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {items.map(({ href, icon, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="relative flex h-full flex-col items-center gap-2 rounded-sm bg-card px-2 py-3 text-center text-xs leading-tight font-semibold ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
            >
              <IconCircle icon={icon} className="size-10 [&_svg]:size-5" />
              {label}
              {href === CHAT_ROUTE && <ChatUnreadBadge />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
