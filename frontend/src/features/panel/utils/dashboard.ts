import type { Expense } from "@/features/expense/types/expenseTypes";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import type { Student } from "@/features/student/types/studentTypes";
import { addDaysIso } from "@/lib/dates";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const LIMIT = 6;

export interface MonthFlow {
  key: string;
  label: string;
  income: number;
  expense: number;
}

export function monthlyFlow(fees: readonly MonthlyFee[], expenses: readonly Expense[], today: string, months = 6): MonthFlow[] {
  const [year, month] = today.split("-").map(Number);

  return Array.from({ length: months }, (_, index) => {
    const date = new Date(Date.UTC(year, month - months + index, 1));
    const key = date.toISOString().slice(0, 7);
    const paid = <T extends { status: string; datePayment: string | null }>(list: readonly T[]) => list.filter((item) => item.status === "paid" && item.datePayment?.startsWith(key));

    return {
      key,
      label: MONTHS[date.getUTCMonth()],
      income: paid(fees).reduce((total, fee) => total + (fee.amountPaid ?? fee.fullPayment - (fee.discountPayment ?? 0)), 0),
      expense: paid(expenses).reduce((total, expense) => total + (expense.amountPaid ?? expense.totalAmount), 0),
    };
  });
}

export function dailyCheckIns(days: readonly { date: string; checkIns: number }[], today: string, length = 14) {
  return Array.from({ length }, (_, index) => {
    const date = addDaysIso(today, index + 1 - length);

    return { date, label: date.slice(8), checkIns: days.find((day) => day.date === date)?.checkIns ?? 0 };
  });
}

export function dueFees(fees: readonly MonthlyFee[], students: readonly Student[], today: string) {
  const limit = addDaysIso(today, 7);

  return fees
    .filter((fee) => fee.status === "pending" && fee.dueDate <= limit)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .flatMap((fee) => {
      const student = students.find(({ id }) => id === fee.studentId);

      return student ? [{ id: fee.id, studentId: student.id, name: student.name, imagePath: student.imagePath, dueDate: fee.dueDate, amount: fee.fullPayment - (fee.discountPayment ?? 0), overdue: fee.dueDate < today }] : [];
    })
    .slice(0, LIMIT);
}

export function upcomingBirthdays(students: readonly Student[], today: string) {
  const days = Array.from({ length: 8 }, (_, index) => addDaysIso(today, index));

  return students
    .filter((student) => student.isActive && student.birthDate)
    .flatMap((student) => {
      const date = days.find((day) => day.slice(5) === student.birthDate?.slice(5));

      return date ? [{ studentId: student.id, name: student.name, imagePath: student.imagePath, date, isToday: date === today }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name))
    .slice(0, LIMIT);
}
