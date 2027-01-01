import { Activity, CalendarCheck, Cake, CircleCheck, CircleX, Hash, Mail, MessageCircle, PartyPopper, Pencil, Phone, Target, Ruler, VenusAndMars, Weight } from "lucide-react";
import Link from "next/link";

import { BackLink } from "@/components/BackLink";
import { IconCircle } from "@/components/IconCircle";
import { PageTitle } from "@/components/PageTitle";
import { PhotoZoom } from "@/components/PhotoZoom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ResetPasswordButton } from "@/features/student/components/ResetPasswordButton";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import { StudentChatButton } from "@/features/student/components/StudentChatButton";
import { StudentPhotoEditor } from "@/features/student/components/StudentPhotoEditor";
import type { Student } from "@/features/student/types/studentTypes";
import { bodyMassIndex, formatStudentDate } from "@/features/student/utils/studentDisplay";
import { ageInYears, birthdayStatus, whatsappUrl } from "@/features/student/utils/studentInsights";
import { plural } from "@/lib/plural";

const measure = (value: number | null, unit: string, digits: number) =>
  value === null ? "-" : `${value.toLocaleString("pt-BR", { maximumFractionDigits: digits })} ${unit}`;

interface StudentProfileHeaderProps {
  student: Student;
  canUpdate: boolean;
  canChat: boolean;
  today: string;
  isLate: boolean;
}

export function StudentProfileHeader({ student, canUpdate, canChat, today, isLate }: StudentProfileHeaderProps) {
  const age = ageInYears(student.birthDate, today);
  const birthday = birthdayStatus(student.birthDate, today);
  const firstName = student.name.split(" ")[0];
  const alerts = [
    { verb: "Cobrar", show: isLate, text: `Olá, ${firstName}! Identificamos uma mensalidade em aberto. Podemos ajudar a regularizar?` },
    { verb: "Parabenizar", show: birthday === "today", text: `Feliz aniversário, ${firstName}! Muita saúde e bons treinos!` },
  ].filter((alert) => alert.show);
  const messages = alerts.length > 0 ? alerts : [{ verb: "Chamar", text: `Olá, ${firstName}!` }];
  const whatsappActions = messages.flatMap(({ verb, text }) => {
    const href = whatsappUrl(student.phone, text);

    return href ? [{ label: `${verb} no WhatsApp`, href }] : [];
  });
  const contacts = [
    { icon: Hash, value: `Código ${student.code}`, href: null },
    { icon: Target, value: student.goal && `Objetivo: ${student.goal}`, href: null },
    { icon: Mail, value: student.email, href: `mailto:${student.email}` },
    { icon: Phone, value: student.phone, href: `tel:${student.phone?.replace(/\D/g, "")}` },
  ];
  const stats = [
    { icon: VenusAndMars, label: "Gênero", value: student.gender ?? "-" },
    { icon: Cake, label: "Nascimento", value: formatStudentDate(student.birthDate), detail: age === null ? null : plural(age, "ano") },
    { icon: CalendarCheck, label: "Entrada", value: formatStudentDate(student.entryDate) },
    { icon: Weight, label: "Peso", value: measure(student.weight, "kg", 1) },
    { icon: Ruler, label: "Altura", value: measure(student.height, "m", 2) },
    { icon: Activity, label: "IMC", value: bodyMassIndex(student.weight, student.height) ?? "-" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink href="/app/alunos" label="Alunos" />
        {canUpdate && (
          <div className="flex flex-wrap gap-2">
            {student.email && <ResetPasswordButton student={student} />}
            <Button asChild className="h-10 px-4 text-sm">
              <Link href={`/app/alunos/${student.id}/editar?voltar=/app/alunos/${student.id}`}>
                <Pencil className="size-4" /> Editar
              </Link>
            </Button>
          </div>
        )}
      </div>

      <PageTitle title="Perfil do aluno" description="Contato, frequência, treinos, mensalidades e avaliações." />

      <Card className="rounded-sm" data-tour="student-header">
        <CardContent className="flex flex-col gap-6 sm:px-8">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:flex-wrap sm:gap-6 sm:text-left">
            {canUpdate ? (
              <StudentPhotoEditor student={student} />
            ) : (
              <PhotoZoom name={student.name} imagePath={student.imagePath}>
                <StudentAvatar name={student.name} imagePath={student.imagePath} className="size-28 text-3xl ring-4 ring-brand/20" />
              </PhotoZoom>
            )}
            <div className="flex min-w-0 flex-col items-center gap-2 sm:flex-1 sm:basis-80 sm:items-start">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <h2 className="text-3xl font-bold tracking-tight wrap-break-word">{student.name}</h2>
                <Badge variant={student.isActive ? "default" : "secondary"} className="gap-1">
                  {student.isActive ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
                  {student.isActive ? "Ativo" : "Inativo"}
                </Badge>
                {birthday && (
                  <Badge variant="outline" className="gap-1 border-brand text-brand">
                    <PartyPopper aria-hidden="true" />
                    {birthday === "today" ? "Aniversário hoje" : "Aniversário este mês"}
                  </Badge>
                )}
              </div>
              <ul className="flex flex-wrap justify-center gap-2 text-sm sm:justify-start">
                {contacts.map(({ icon: Icon, value, href }) => {
                  if (!value) return null;
                  const content = (
                    <>
                      <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                      <span className="truncate">{value}</span>
                    </>
                  );

                  return (
                    <li key={value} className="flex min-w-0 max-w-full rounded-full border bg-muted/40">
                      {href ? (
                        <a href={href} className="flex min-w-0 items-center gap-2 rounded-full px-3 py-1.5 hover:text-brand">
                          {content}
                        </a>
                      ) : (
                        <span className="flex min-w-0 items-center gap-2 px-3 py-1.5">{content}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            {(whatsappActions.length > 0 || canChat) && (
              <div className="flex w-full flex-col gap-2 sm:w-auto">
                {whatsappActions.map((action) => (
                  <Button key={action.label} asChild variant="outline" className="h-11 gap-2 border-emerald-500/50 px-4 text-emerald-500 hover:text-emerald-500">
                    <a href={action.href} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden="true" /> {action.label}
                    </a>
                  </Button>
                ))}
                {canChat && messages.map(({ verb, text }) => <StudentChatButton key={verb} studentId={student.id} label={`${verb} no chat`} text={text} />)}
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t pt-6 min-[26rem]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {stats.map(({ icon, label, value, detail }) => (
              <div key={label} className="flex items-center gap-3 rounded-sm border bg-muted/30 p-3">
                <IconCircle icon={icon} className="size-10 [&_svg]:size-5" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-base font-bold">{value}</dd>
                  {detail && <dd className="text-sm text-muted-foreground">{detail}</dd>}
                </div>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
