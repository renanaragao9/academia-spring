import { AppLogo } from "@/components/AppLogo";
import { APP_NAME } from "@/lib/appName";
import { cn } from "@/lib/utils";

export function AuthBrand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <AppLogo />
      <span className="text-xl font-bold tracking-tight">{APP_NAME}</span>
    </div>
  );
}
