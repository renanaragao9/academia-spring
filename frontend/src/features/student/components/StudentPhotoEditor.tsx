"use client";

import { Camera } from "lucide-react";
import { useState } from "react";

import { PhotoDialog } from "@/components/PhotoDialog";
import { PhotoZoom } from "@/components/PhotoZoom";
import { Button } from "@/components/ui/button";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import { studentService } from "@/features/student/services/studentService";
import type { Student } from "@/features/student/types/studentTypes";

export function StudentPhotoEditor({ student }: { student: Student }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex shrink-0 flex-col items-center gap-3">
      <PhotoZoom name={student.name} imagePath={student.imagePath}>
        <StudentAvatar name={student.name} imagePath={student.imagePath} className="size-28 text-3xl ring-4 ring-brand/20" />
      </PhotoZoom>
      <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Camera /> {student.imagePath ? "Trocar foto" : "Colocar foto"}
      </Button>
      {isOpen && (
        <PhotoDialog
          title="Foto do aluno"
          name={student.name}
          imagePath={student.imagePath}
          onUpload={(file) => studentService.uploadPhoto(student.id, file)}
          onRemove={() => studentService.removePhoto(student.id)}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
