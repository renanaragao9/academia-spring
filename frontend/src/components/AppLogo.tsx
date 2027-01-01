import Image from "next/image";

import { APP_LOGO } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function AppLogo({ className }: { className?: string }) {
  return <Image src={APP_LOGO} alt="" width={80} height={80} loading="eager" className={cn("size-10 shrink-0 object-contain", className)} />;
}
