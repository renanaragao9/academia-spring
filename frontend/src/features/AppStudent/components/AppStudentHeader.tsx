"use client";

import Link from "next/link";

import { ThemeToggle } from "@/components/ThemeToggle";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { APP_STUDENT_BFF, APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";
import { UserAvatar } from "@/features/user/components/UserAvatar";

export function AppStudentHeader() {
  const { company } = useAppStudent();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-2xl items-center gap-3 px-4">
        <Link href={APP_STUDENT_HOME} className="flex min-w-0 flex-1 items-center gap-3">
          <UserAvatar name={company.name} imagePath={company.photoVersion ? `${APP_STUDENT_BFF}/logo?v=${company.photoVersion}` : null} className="size-10" />
          <span className="truncate font-bold">{company.name}</span>
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
