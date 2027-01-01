"use client";

import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { UserAvatar } from "@/features/user/components/UserAvatar";

export function AppStudentBrand() {
  const { company } = useAppStudent();

  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserAvatar name={company.name} imagePath={companyLogoPath(company.photoVersion)} className="size-10" />
      <span className="font-bold wrap-anywhere">{company.name}</span>
    </span>
  );
}
