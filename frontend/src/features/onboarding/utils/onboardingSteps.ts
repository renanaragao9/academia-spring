import type { Onboarding, OnboardingStepKey } from "@/features/onboarding/types/onboardingTypes";
import { can } from "@/lib/auth/permissions";

interface StepDefinition {
  key: OnboardingStepKey;
  title: string;
  description: string;
  action: string;
  href: string;
  permission: string;
}

export interface OnboardingStep extends StepDefinition {
  isDone: boolean;
  isNext: boolean;
}

const STEPS: readonly StepDefinition[] = [
  { key: "configuration", title: "Preencha os dados da academia", description: "Nome, contato, endereço e a cor do sistema.", action: "Preencher", href: "/app/configuracoes", permission: "configurations.create" },
  { key: "plans", title: "Defina o valor dos planos", description: "O valor do plano preenche a mensalidade e aparece para os alunos.", action: "Definir valores", href: "/app/tipos-plano", permission: "plan-types.update" },
  { key: "exercises", title: "Cadastre os exercícios", description: "Importe a lista pronta ou cadastre os seus. Para começar do zero, crie antes os grupos musculares e os tipos de equipamento.", action: "Cadastrar", href: "/app/exercicios", permission: "exercises.create" },
  { key: "students", title: "Cadastre o primeiro aluno", description: "Com nome e contato já dá para começar.", action: "Cadastrar", href: "/app/alunos/novo", permission: "students.create" },
  { key: "fees", title: "Lance a primeira mensalidade", description: "O sistema avisa quando ela estiver para vencer ou atrasar.", action: "Lançar", href: "/app/mensalidades/nova", permission: "monthly-fees.create" },
  { key: "sheets", title: "Monte a primeira ficha de treino", description: "O aluno acompanha o treino pelo app e pelo totem.", action: "Montar", href: "/app/fichas/nova", permission: "training-sheets.create" },
];

export function canSeeOnboarding(permissions: readonly string[], hasCompany: boolean): boolean {
  return hasCompany && can(permissions, "configurations.view") && can(permissions, "configurations.update");
}

export function onboardingSteps(onboarding: Onboarding, permissions: readonly string[]): OnboardingStep[] {
  if (onboarding.finished) return [];

  const allowed = STEPS.filter(({ permission }) => can(permissions, permission));
  const next = allowed.find(({ key }) => !onboarding[key]);

  return allowed.map((step) => ({ ...step, isDone: onboarding[step.key], isNext: step === next }));
}
