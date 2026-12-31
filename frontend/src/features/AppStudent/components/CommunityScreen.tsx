"use client";

import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { appStudentCommunityApi } from "@/features/AppStudent/services/appStudentService";
import { companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { CommunityView } from "@/features/community/components/CommunityView";

export function CommunityScreen() {
  const { company, student, today } = useAppStudent();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight">Comunidade</h1>
        <p className="text-muted-foreground">Todos os alunos da academia veem o que você publica.</p>
      </div>
      <CommunityView userName={student.profile.name} api={appStudentCommunityApi} company={{ name: company.name, imagePath: companyLogoPath(company.photoVersion) }} today={today} placeholder="Como foi o treino hoje?" />
    </div>
  );
}
