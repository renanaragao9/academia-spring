"use client";

import { CalendarCheck, CalendarClock, CalendarRange, CircleCheck, Clock, Receipt, TriangleAlert, Wallet, type LucideIcon } from "lucide-react";

import { ScreenTitle } from "@/features/AppStudent/components/ScreenTitle";
import { EmptyState } from "@/components/EmptyState";
import { SummaryCard } from "@/components/SummaryCard";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import type { AppStudentPayment } from "@/features/AppStudent/types/appStudentTypes";
import { paymentTotals } from "@/features/AppStudent/utils/paymentTotals";
import { formatStudentDate } from "@/features/student/utils/studentDisplay";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { formatBrl } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

const SITUATIONS = {
  paid: { icon: CircleCheck, label: "Paga", border: "border-l-emerald-500", badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  pending: { icon: Clock, label: "Pendente", border: "border-l-amber-500", badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  late: { icon: TriangleAlert, label: "Atrasada", border: "border-l-destructive", badge: "bg-destructive/15 text-destructive" },
};

function Detail({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <IconCircle icon={icon} className="size-8 bg-muted text-muted-foreground [&_svg]:size-4" />
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="ml-auto text-right font-semibold">{value}</dd>
    </div>
  );
}

function PaymentCard({ payment }: { payment: AppStudentPayment }) {
  const isPaid = payment.status === "paid";
  const { icon, label, border, badge } = SITUATIONS[isPaid ? "paid" : payment.overdue ? "late" : "pending"];

  return (
    <li className={cn("flex flex-col gap-3 rounded-xl border border-l-4 bg-card p-4", border)}>
      <div className="flex items-center gap-3">
        <IconCircle icon={icon} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-bold wrap-anywhere">{payment.planName}</h3>
          <span className={cn("mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold", badge)}>{label}</span>
        </div>
        <p className="shrink-0 text-xl font-extrabold tabular-nums">{formatBrl(payment.amount)}</p>
      </div>
      <dl className="flex flex-col gap-2 border-t pt-3 text-sm">
        <Detail icon={CalendarRange} label="Período" value={`${formatStudentDate(payment.startDate)} a ${formatStudentDate(payment.endDate)}`} />
        <Detail icon={CalendarClock} label="Vencimento" value={formatStudentDate(payment.dueDate)} />
        {isPaid && payment.datePayment && <Detail icon={CalendarCheck} label="Pago em" value={formatStudentDate(payment.datePayment)} />}
        {isPaid && <Detail icon={Wallet} label="Forma" value={payment.paymentTypeName} />}
      </dl>
    </li>
  );
}

export function PaymentsScreen() {
  const { payments } = useAppStudent();
  const { paidCount, paidAmount, openAmount, nextDueDate, hasOverdue } = paymentTotals(payments);

  return (
    <div className="flex flex-col gap-5">
      <ScreenTitle icon={Receipt} title="Pagamentos" subtitle="Dúvidas sobre um pagamento, fale com a recepção." />

      {payments.length === 0 ? (
        <EmptyState icon={Receipt} title="Nenhum pagamento registrado" />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <SummaryCard icon={CircleCheck} label="Total pago" value={formatBrl(paidAmount)} hint={plural(paidCount, "pagamento")} />
            <SummaryCard icon={hasOverdue ? TriangleAlert : Clock} label="Em aberto" value={formatBrl(openAmount)} hint={nextDueDate ? `${hasOverdue ? "Venceu" : "Vence"} em ${formatStudentDate(nextDueDate)}` : "Nada a pagar"} isLate={hasOverdue} />
          </div>
          <section aria-labelledby="history-title" className="flex flex-col gap-3">
            <h2 id="history-title" className="text-lg font-bold">
              Histórico
            </h2>
            <ul className="flex flex-col gap-3">
              {payments.map((payment) => (
                <PaymentCard key={payment.id} payment={payment} />
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
