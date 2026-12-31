import Image from "next/image";

import { initials } from "@/features/student/utils/studentDisplay";
import { cn } from "@/lib/utils";

interface StudentAvatarProps {
  name: string;
  imagePath: string | null;
  className: string;
}

export function StudentAvatar({ name, imagePath, className }: StudentAvatarProps) {
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-bold text-brand-foreground", className)}>
      {imagePath ? <Image src={imagePath} alt={`Foto de ${name}`} fill unoptimized className="object-cover" /> : initials(name)}
    </span>
  );
}
