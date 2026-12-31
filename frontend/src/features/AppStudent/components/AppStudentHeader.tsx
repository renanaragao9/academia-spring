"use client";

import Link from "next/link";

import { ThemeToggle } from "@/components/ThemeToggle";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { APP_STUDENT_HOME, companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { useContentWidth } from "@/features/AppStudent/utils/useContentWidth";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

export function AppStudentHeader() {
  const { company } = useAppStudent();
  const width = useContentWidth();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className={cn("mx-auto flex h-16 w-full items-center gap-3 px-4", width)}>
        <Link href={APP_STUDENT_HOME} className="flex min-w-0 flex-1 items-center gap-3">
          <UserAvatar name={company.name} imagePath={companyLogoPath(company.photoVersion)} className="size-10" />
          <span className="truncate font-bold">{company.name}</span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
