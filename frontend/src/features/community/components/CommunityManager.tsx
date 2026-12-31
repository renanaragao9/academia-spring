"use client";

import { CommunityView } from "@/features/community/components/CommunityView";
import { panelCommunityApi } from "@/features/community/services/communityApi";
import type { CommunityCompany } from "@/features/community/types/communityTypes";

interface CommunityManagerProps {
  company: CommunityCompany;
  userName: string;
  today: string;
  canPublish: boolean;
  canLike: boolean;
  canModerate: boolean;
  linksToStudents: boolean;
}

export function CommunityManager(props: CommunityManagerProps) {
  return <CommunityView api={panelCommunityApi} placeholder="Escreva um aviso ou novidade para os alunos" {...props} />;
}
