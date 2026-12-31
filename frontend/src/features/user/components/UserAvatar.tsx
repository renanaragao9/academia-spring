import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/features/panel/utils/format";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  imagePath: string | null;
  className?: string;
}

export function UserAvatar({ name, imagePath, className }: UserAvatarProps) {
  return (
    <Avatar className={cn("shrink-0", className)}>
      {imagePath && <AvatarImage src={imagePath} alt="" />}
      <AvatarFallback className="bg-brand-soft font-semibold text-brand-deep">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
