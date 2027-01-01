import type { ReactNode } from "react";

import { HideTooltips } from "@/components/ui/tooltip";

export default function Layout({ children }: { children: ReactNode }) {
  return <HideTooltips>{children}</HideTooltips>;
}
