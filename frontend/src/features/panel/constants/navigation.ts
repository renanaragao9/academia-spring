import { Banknote, ClipboardList, Dumbbell, LayoutDashboard, Receipt, ShieldCheck, UserCog, Users, Activity, type LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
}

export const NAVIGATION: readonly NavItem[] = [
  { label: "Visão geral", href: "/app", icon: LayoutDashboard },
  { label: "Alunos", href: "/app/alunos", icon: Users, permission: "students.view" },
  { label: "Fichas de treino", href: "/app/fichas", icon: ClipboardList, permission: "training-sheets.view" },
  { label: "Avaliações", href: "/app/avaliacoes", icon: Activity, permission: "assessments.view" },
  { label: "Mensalidades", href: "/app/mensalidades", icon: Banknote, permission: "monthly-fees.view" },
  { label: "Despesas", href: "/app/despesas", icon: Receipt, permission: "expenses.view" },
  { label: "Exercícios", href: "/app/exercicios", icon: Dumbbell, permission: "exercises.view" },
  { label: "Usuários", href: "/app/usuarios", icon: UserCog, permission: "users.view" },
  { label: "Perfis", href: "/app/perfis", icon: ShieldCheck, permission: "roles.view" },
];
