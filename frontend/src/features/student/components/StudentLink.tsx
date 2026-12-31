import Link from "next/link";

interface StudentLinkProps {
  students: readonly { id: number; name: string }[];
  studentId: number;
}

export function StudentLink({ students, studentId }: StudentLinkProps) {
  const student = students.find((option) => option.id === studentId);
  if (!student) return "-";

  return (
    <Link href={`/app/alunos/${student.id}`} className="text-brand hover:underline">
      {student.name}
    </Link>
  );
}
