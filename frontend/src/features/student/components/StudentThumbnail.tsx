import { UserRound } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { PhotoZoom } from "@/components/PhotoZoom";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";

interface StudentThumbnailProps {
  students: readonly { id: number; name: string; imagePath?: string | null }[];
  studentId: number | null;
}

export function StudentThumbnail({ students, studentId }: StudentThumbnailProps) {
  const student = students.find((option) => option.id === studentId);

  if (!student) return <IconCircle icon={UserRound} className="size-9 [&_svg]:size-4" />;

  const imagePath = student.imagePath ?? null;

  return (
    <PhotoZoom name={student.name} imagePath={imagePath}>
      <StudentAvatar name={student.name} imagePath={imagePath} className="size-9 text-xs" />
    </PhotoZoom>
  );
}
