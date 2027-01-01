import type { AppStudentPayment } from "@/features/AppStudent/types/appStudentTypes";

export function paymentTotals(payments: readonly AppStudentPayment[]) {
  const paid = payments.filter((payment) => payment.status === "paid");
  const open = payments.filter((payment) => payment.status !== "paid");
  const sum = (list: readonly AppStudentPayment[]) => list.reduce((total, payment) => total + payment.amount, 0);

  return {
    paidCount: paid.length,
    paidAmount: sum(paid),
    openAmount: sum(open),
    nextDueDate: open.map((payment) => payment.dueDate).sort()[0] ?? null,
    hasOverdue: open.some((payment) => payment.overdue),
  };
}
