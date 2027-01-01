"use client";

import { MessagesSquare } from "lucide-react";
import { ScreenTitle } from "@/features/AppStudent/components/ScreenTitle";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { appStudentCommunityApi } from "@/features/AppStudent/services/appStudentService";
import { companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { CommunityView } from "@/features/community/components/CommunityView";

export function CommunityScreen() {
  const { company, student, today } = useAppStudent();

  return (
    <div className="flex flex-col gap-5">
      <ScreenTitle icon={MessagesSquare} title="Comunidade" subtitle="Todos os alunos da academia veem o que você publica." />
      <CommunityView userName={student.profile.name} api={appStudentCommunityApi} company={{ name: company.name, imagePath: companyLogoPath(company.photoVersion) }} today={today} placeholder="Como foi o treino hoje?" />
    </div>
  );
}
