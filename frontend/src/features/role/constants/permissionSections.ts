export interface PermissionSection {
  title: string;
  description: string;
  resources: readonly string[];
}

export const PERMISSION_SECTIONS: readonly PermissionSection[] = [
  { title: "Pessoas e acesso", description: "Alunos, equipe e quem pode o quê.", resources: ["students", "student-health", "check-ins", "community", "chat", "users", "roles", "permissions"] },
  { title: "Treinos", description: "Fichas, exercícios e seus cadastros.", resources: ["training-sheets", "training-sheet-divisions", "training-divisions", "training-exercises", "exercises", "muscle-groups", "equipment-types"] },
  { title: "Avaliações", description: "Avaliações físicas e medidas.", resources: ["assessments", "assessment-items", "measurement-types"] },
  { title: "Financeiro", description: "Mensalidades, despesas e seus cadastros.", resources: ["monthly-fees", "expenses", "expense-types", "payment-types", "plan-types"] },
  { title: "Sistema", description: "Ajustes gerais da academia.", resources: ["configurations", "reports"] },
];
