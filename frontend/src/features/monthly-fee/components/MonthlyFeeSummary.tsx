import { CalendarClock, CircleCheck, Wallet } from "lucide-react";

import { SectionTitle } from "@/components/SectionTitle";
import { SummaryCard } from "@/components/SummaryCard";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { feeSummary, formatIsoDate } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { formatBrl } from "@/lib/numbers";

const fees = (count: number) => `${count} ${count === 1 ? "mensalidade" : "mensalidades"}`;

export function MonthlyFeeSummary({ fees: records, today }: { fees: MonthlyFee[]; today: string }) {
  if (records.length === 0) return null;
  const { paidCount, paidAmount, openCount, openAmount, overdueAmount, next } = feeSummary(records, today);

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle icon={Wallet} title="Resumo financeiro" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard icon={CircleCheck} label="Total pago" value={formatBrl(paidAmount)} hint={paidCount === 0 ? "Nenhum pagamento registrado" : fees(paidCount)} />
        <SummaryCard icon={Wallet} label="Em aberto" value={formatBrl(openAmount)} hint={overdueAmount > 0 ? `${formatBrl(overdueAmount)} em atraso` : openCount === 0 ? "Nada a receber" : fees(openCount)} isLate={overdueAmount > 0} />
        <SummaryCard icon={CalendarClock} label="Próximo vencimento" value={next ? formatIsoDate(next.dueDate) : "-"} hint={next ? formatBrl(next.amount) : "Nenhuma mensalidade a vencer"} />
      </div>
    </section>
  );
}
