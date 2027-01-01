import { Activity, Banknote, ClipboardList, MessageCircle, Receipt, UserPlus } from "lucide-react";

import { CHAT_ROUTE, type NavItem } from "@/features/panel/constants/navigation";

export const SHORTCUTS: readonly NavItem[] = [
  { label: "Novo aluno", href: "/app/alunos/novo", icon: UserPlus, permission: "students.create" },
  { label: "Nova mensalidade", href: "/app/mensalidades/nova", icon: Banknote, permission: "monthly-fees.create" },
  { label: "Nova ficha", href: "/app/fichas/nova", icon: ClipboardList, permission: "training-sheets.create" },
  { label: "Nova avaliação", href: "/app/avaliacoes/nova", icon: Activity, permission: "assessments.create" },
  { label: "Nova despesa", href: "/app/despesas/nova", icon: Receipt, permission: "expenses.create" },
  { label: "Chat", href: CHAT_ROUTE, icon: MessageCircle, permission: "chat.view" },
];
