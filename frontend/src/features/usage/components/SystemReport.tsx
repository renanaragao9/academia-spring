import { Activity, Clock, LayoutDashboard, LogIn, MousePointerClick, Users } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { SummaryCard } from "@/components/SummaryCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bars, Section } from "@/features/usage/components/ReportBlocks";
import type { UsageReport } from "@/features/usage/types/usageTypes";
import { formatDuration, screenName } from "@/features/usage/utils/usage";

const dateTime = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)} ${value.slice(11, 16)}`;

export function SystemReport({ report }: { report: UsageReport }) {
  const { totals, screens, users, buttons, days, hours, recent } = report;

  if (screens.length === 0 && buttons.length === 0) return <EmptyState icon={Activity} title="Nenhum uso registrado no período" />;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={LogIn} label="Acessos a telas" value={String(totals.views)} hint="Telas abertas no período" />
        <SummaryCard icon={Users} label="Usuários ativos" value={String(totals.users)} hint="Quem usou o sistema" />
        <SummaryCard icon={Clock} label="Tempo de uso" value={formatDuration(totals.seconds)} hint={totals.users > 0 ? `${formatDuration(Math.round(totals.seconds / totals.users))} por usuário` : "-"} />
        <SummaryCard icon={MousePointerClick} label="Botões usados" value={String(totals.clicks)} hint="Cliques no período" />
      </div>

      <Section icon={LayoutDashboard} title="Telas mais acessadas" description="Com quem acessou cada uma.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tela</TableHead>
              <TableHead className="text-right">Acessos</TableHead>
              <TableHead className="text-right">Tempo</TableHead>
              <TableHead>Quem acessou</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {screens.map((screen) => (
              <TableRow key={screen.path}>
                <TableCell className="font-medium">{screenName(screen.path)}</TableCell>
                <TableCell className="text-right tabular-nums">{screen.views}</TableCell>
                <TableCell className="text-right tabular-nums">{formatDuration(screen.seconds)}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{screen.visitors.map((visitor) => `${visitor.name} (${visitor.views})`).join(", ")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section icon={Users} title="Uso por usuário" description="Tempo ativo, telas e botões de cada pessoa.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead className="text-right">Tempo</TableHead>
              <TableHead className="text-right">Acessos</TableHead>
              <TableHead className="text-right">Cliques</TableHead>
              <TableHead className="text-right">Último uso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell className="text-right tabular-nums">{formatDuration(user.seconds)}</TableCell>
                <TableCell className="text-right tabular-nums">{user.views}</TableCell>
                <TableCell className="text-right tabular-nums">{user.clicks}</TableCell>
                <TableCell className="text-right tabular-nums">{dateTime(user.lastAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section icon={MousePointerClick} title="Botões mais usados">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Botão</TableHead>
              <TableHead>Tela</TableHead>
              <TableHead className="text-right">Cliques</TableHead>
              <TableHead className="text-right">Usuários</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buttons.map((button) => (
              <TableRow key={`${button.path}-${button.label}`}>
                <TableCell className="font-medium">{button.label}</TableCell>
                <TableCell className="text-muted-foreground">{screenName(button.path)}</TableCell>
                <TableCell className="text-right tabular-nums">{button.clicks}</TableCell>
                <TableCell className="text-right tabular-nums">{button.users}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section icon={Activity} title="Acessos por dia">
          <Bars items={days.map((day) => ({ key: day.date, label: `${day.date.slice(8)}/${day.date.slice(5, 7)}`, value: day.views, text: `${day.views} · ${formatDuration(day.seconds)}` }))} />
        </Section>
        <Section icon={Clock} title="Horários de maior uso">
          <Bars items={hours.map((hour) => ({ key: String(hour.hour), label: `${String(hour.hour).padStart(2, "0")}h`, value: hour.views, text: String(hour.views) }))} />
        </Section>
      </div>

      <Section icon={LogIn} title="Últimos acessos">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quando</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Tela</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.map((access, index) => (
              <TableRow key={`${access.at}-${index}`}>
                <TableCell className="tabular-nums">{dateTime(access.at)}</TableCell>
                <TableCell className="font-medium">{access.name}</TableCell>
                <TableCell className="text-muted-foreground">{screenName(access.path)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </div>
  );
}
