import { Activity, AlertTriangle, Banknote, Cake, CalendarCheck, CalendarClock, CalendarX, CheckCircle2, ClipboardList, Footprints, HandCoins, Receipt, UserCheck, UserPlus, Wallet, type LucideIcon } from "lucide-react";

import type { Assessment } from "@/features/assessment/types/assessmentTypes";
import { assessmentStats, type AssessmentStatFilter, type AssessmentStats } from "@/features/assessment/utils/assessmentDisplay";
import type { Expense } from "@/features/expense/types/expenseTypes";
import { expenseStats, type ExpenseStatFilter, type ExpenseStats } from "@/features/expense/utils/expenseDisplay";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { monthlyFeeStats, type FeeStatFilter, type MonthlyFeeStats } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { CHAT_ROUTE, type NavItem } from "@/features/panel/constants/navigation";
import { SHORTCUTS } from "@/features/panel/constants/shortcuts";
import { filterNavigation } from "@/features/panel/utils/navigation";
import type { Student } from "@/features/student/types/studentTypes";
import { studentStats, type StudentStatFilter, type StudentStats } from "@/features/student/utils/studentDisplay";
import { ABSENT_DAYS } from "@/features/student/utils/studentInsights";
import type { TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { sheetStats, type SheetStatFilter, type SheetStats } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { can } from "@/lib/auth/permissions";
import { formatBrl } from "@/lib/numbers";
import { plural } from "@/lib/plural";

export interface OverviewRecords {
  students: Student[] | null;
  fees: MonthlyFee[] | null;
  expenses: Expense[] | null;
  sheets: TrainingSheet[] | null;
  assessments: Assessment[] | null;
}

export interface OverviewStats {
  students: StudentStats | null;
  fees: MonthlyFeeStats | null;
  expenses: ExpenseStats | null;
  sheets: SheetStats | null;
  assessments: AssessmentStats | null;
}

export interface AttentionItem {
  icon: LucideIcon;
  label: string;
  hint: string;
  count: number;
  tone: "danger" | "warning";
  href: string;
}

export interface OverviewNumber {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  href: string;
}

const OVERVIEW_PERMISSIONS = ["students.view", "monthly-fees.view", "expenses.view", "training-sheets.view", "assessments.view"];

const studentsHref = (filter: StudentStatFilter) => `/app/alunos?filtro=${filter}`;
const feesHref = (filter: FeeStatFilter) => `/app/mensalidades?filtro=${filter}`;
const expensesHref = (filter: ExpenseStatFilter) => `/app/despesas?filtro=${filter}`;
const sheetsHref = (filter: SheetStatFilter) => `/app/fichas?filtro=${filter}`;
const assessmentsHref = (filter: AssessmentStatFilter) => `/app/avaliacoes?filtro=${filter}`;

export function visibleShortcuts(permissions: readonly string[], hasCompany: boolean): NavItem[] {
  return filterNavigation(SHORTCUTS, permissions).filter(({ href }) => hasCompany || href !== CHAT_ROUTE);
}

export function hasOverview(permissions: readonly string[]): boolean {
  return OVERVIEW_PERMISSIONS.some((permission) => can(permissions, permission));
}

export function overviewStats({ students, fees, expenses, sheets, assessments }: OverviewRecords, today: string): OverviewStats {
  return {
    students: students && studentStats(students, today),
    fees: fees && monthlyFeeStats(fees, today),
    expenses: expenses && expenseStats(expenses, today),
    sheets: sheets && sheetStats(sheets, today),
    assessments: assessments && assessmentStats(assessments, today),
  };
}

export function attentionItems({ students, fees, expenses, sheets, assessments }: OverviewStats, hasCheckIns: boolean): AttentionItem[] {
  const items: AttentionItem[] = [];

  if (fees) items.push({ icon: AlertTriangle, label: "Mensalidades atrasadas", hint: `${formatBrl(fees.overdueAmount)} a receber`, count: fees.overdueCount, tone: "danger", href: feesHref("atrasadas") });
  if (expenses) items.push({ icon: Receipt, label: "Despesas atrasadas", hint: `${formatBrl(expenses.overdueAmount)} a pagar`, count: expenses.overdueCount, tone: "danger", href: expensesHref("atrasadas") });
  if (sheets) items.push({ icon: CalendarX, label: "Fichas vencidas", hint: "Ativas com prazo vencido", count: sheets.expired, tone: "danger", href: sheetsHref("vencidas") });
  if (assessments) items.push({ icon: Activity, label: "Reavaliações atrasadas", hint: "Avaliações ativas com prazo vencido", count: assessments.expired, tone: "danger", href: assessmentsHref("vencidas") });
  if (students && hasCheckIns) items.push({ icon: Footprints, label: "Alunos sumidos", hint: `${ABSENT_DAYS} dias ou mais sem vir`, count: students.absent, tone: "danger", href: studentsHref("sumidos") });
  if (fees) items.push({ icon: Banknote, label: "Mensalidades a vencer", hint: "Vencem em até 7 dias", count: fees.dueSoonCount, tone: "warning", href: feesHref("vencendo") });
  if (expenses) items.push({ icon: CalendarClock, label: "Despesas a vencer", hint: "Vencem em até 7 dias", count: expenses.dueSoonCount, tone: "warning", href: expensesHref("vencendo") });
  if (sheets) items.push({ icon: ClipboardList, label: "Fichas a vencer", hint: "Vencem em até 7 dias", count: sheets.expiringSoon, tone: "warning", href: sheetsHref("vencendo") });
  if (assessments) items.push({ icon: Activity, label: "Reavaliações próximas", hint: "Prazo em até 7 dias", count: assessments.expiringSoon, tone: "warning", href: assessmentsHref("vencendo") });

  return items.filter(({ count }) => count > 0);
}

export function financeNumbers({ fees, expenses }: OverviewStats): OverviewNumber[] {
  const received: OverviewNumber[] = fees
    ? [
        { icon: HandCoins, label: "Recebido no mês", value: formatBrl(fees.receivedMonthAmount), hint: plural(fees.paidMonthCount, "mensalidade paga", "mensalidades pagas"), href: feesHref("pagas-mes") },
        { icon: Wallet, label: "A receber", value: formatBrl(fees.toReceiveAmount), hint: plural(fees.pendingCount, "mensalidade pendente", "mensalidades pendentes"), href: feesHref("pendentes") },
      ]
    : [];
  const paid: OverviewNumber[] = expenses
    ? [
        { icon: CheckCircle2, label: "Pago no mês", value: formatBrl(expenses.paidMonthAmount), hint: plural(expenses.paidMonthCount, "despesa paga", "despesas pagas"), href: expensesHref("pagas-mes") },
        { icon: Receipt, label: "A pagar", value: formatBrl(expenses.toPayAmount), hint: plural(expenses.pendingCount, "despesa pendente", "despesas pendentes"), href: expensesHref("pendentes") },
      ]
    : [];

  return [...received, ...paid];
}

export function studentNumbers({ students }: OverviewStats, hasCheckIns: boolean): OverviewNumber[] {
  if (!students) return [];

  const present: OverviewNumber[] = hasCheckIns ? [{ icon: CalendarCheck, label: "Presentes hoje", value: String(students.presentToday), hint: "Fizeram check-in", href: studentsHref("presentes-hoje") }] : [];

  return [
    ...present,
    { icon: UserCheck, label: "Ativos", value: String(students.active), hint: `de ${plural(students.total, "aluno")}`, href: studentsHref("ativos") },
    { icon: UserPlus, label: "Novos no mês", value: String(students.newThisMonth), hint: "Entraram neste mês", href: studentsHref("novos-mes") },
    { icon: Cake, label: "Aniversariantes", value: String(students.birthdays), hint: "Neste mês", href: studentsHref("aniversariantes") },
  ];
}
