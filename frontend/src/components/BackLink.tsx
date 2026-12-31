import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="outline" className="h-11 w-fit gap-2 px-5 text-base">
      <Link href={href}>
        <ArrowLeft className="size-5" aria-hidden="true" /> {label}
      </Link>
    </Button>
  );
}
