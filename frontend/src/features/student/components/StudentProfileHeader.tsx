import { ArrowLeft, Mail, Phone } from "lucide-react";
import Link from "next/link";

import { CardStat } from "@/components/CardStat";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Student } from "@/features/student/types/studentTypes";
import { bodyMassIndex, formatStudentDate, initials } from "@/features/student/utils/studentDisplay";

export function StudentProfileHeader({ student }: { student: Student }) {
  const imc = bodyMassIndex(student.weight, student.height);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/app/alunos" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Alunos
      </Link>

      <Card className="rounded-sm">
        <CardContent className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand text-xl font-bold text-brand-foreground">{initials(student.name)}</span>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-bold tracking-tight">{student.name}</h1>
                <Badge variant={student.isActive ? "default" : "secondary"}>{student.isActive ? "Ativo" : "Inativo"}</Badge>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span>Código {student.code}</span>
                {student.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="size-4" aria-hidden="true" /> {student.email}
                  </span>
                )}
                {student.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="size-4" aria-hidden="true" /> {student.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-6">
            <CardStat label="Gênero" value={student.gender ?? "-"} />
            <CardStat label="Nascimento" value={formatStudentDate(student.birthDate)} />
            <CardStat label="Entrada" value={formatStudentDate(student.entryDate)} />
            <CardStat label="Peso" value={student.weight === null ? "-" : `${student.weight} kg`} />
            <CardStat label="Altura" value={student.height === null ? "-" : `${student.height} m`} />
            <CardStat label="IMC" value={imc ?? "-"} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
