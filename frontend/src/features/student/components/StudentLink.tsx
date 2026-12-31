import Link from "next/link";

import { PhotoZoom } from "@/components/PhotoZoom";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";

interface StudentLinkProps {
  students: readonly { id: number; name: string; imagePath?: string | null }[];
  studentId: number;
  hasAvatar?: boolean;
}

export function StudentLink({ students, studentId, hasAvatar = false }: StudentLinkProps) {
  const student = students.find((option) => option.id === studentId);
  if (!student) return "-";

  const href = `/app/alunos/${student.id}`;
  const imagePath = student.imagePath ?? null;

  if (!hasAvatar) {
    return (
      <Link href={href} className="text-brand hover:underline">
        {student.name}
      </Link>
    );
  }

  const avatar = <StudentAvatar name={student.name} imagePath={imagePath} className="size-9 text-xs" />;

  return (
    <div className="flex w-fit max-w-full items-center gap-3">
      {imagePath && (
        <PhotoZoom name={student.name} imagePath={imagePath}>
          {avatar}
        </PhotoZoom>
      )}
      <Link href={href} className="flex min-w-0 items-center gap-3 text-brand hover:underline">
        {!imagePath && avatar}
        <span className="min-w-0 truncate">{student.name}</span>
      </Link>
    </div>
  );
}
