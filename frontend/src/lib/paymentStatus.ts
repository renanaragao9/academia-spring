export function statusColor(fee: { status: string; overdue: boolean }): string {
  if (fee.status === "paid") return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400";
  if (fee.status === "canceled" || fee.overdue) return "bg-destructive/10 text-destructive dark:bg-destructive/20";
  if (fee.status === "pending") return "bg-yellow-400/25 text-yellow-800 dark:bg-yellow-400/15 dark:text-yellow-300";
  return "bg-secondary text-secondary-foreground";
}
