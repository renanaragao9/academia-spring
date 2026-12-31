"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { FileDropzone } from "@/components/FileDropzone";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { WebcamCapture } from "@/components/WebcamCapture";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import { studentService } from "@/features/student/services/studentService";
import type { Student } from "@/features/student/types/studentTypes";
import { ApiError } from "@/lib/api/errors";
import { MEDIA_TYPES, validateMedia } from "@/lib/media";

interface PhotoDialogProps {
  student: Student;
  onClose: () => void;
}

function PhotoDialog({ student, onClose }: PhotoDialogProps) {
  const router = useRouter();
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  function choosePhoto(file: File | null): void {
    setPhoto(file);
    setPhotoError(validateMedia("image", file));
    setFormError(null);
    setIsConfirming(false);
  }

  async function run(action: () => Promise<unknown>, success: string): Promise<void> {
    setFormError(null);
    setIsSaving(true);
    try {
      await action();
      toast.success(success);
      onClose();
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar a foto. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!photo) return setPhotoError("Escolha uma foto.");
    if (validateMedia("image", photo)) return;
    run(() => studentService.uploadPhoto(student.id, photo), "Foto atualizada.");
  }

  return (
    <RecordFormDialog open onOpenChange={(open) => !open && onClose()} title="Foto do aluno" description={student.name} submitLabel="Salvar" isSaving={isSaving} formError={formError} onSubmit={handleSubmit}>
      <FileDropzone id="profile-photo" label="Foto" hint="JPG, PNG ou WEBP até 10 MB" accept={MEDIA_TYPES.image} file={photo} currentUrl={student.imagePath} onChange={choosePhoto} error={photoError} disabled={isSaving} />
      <WebcamCapture onCapture={choosePhoto} disabled={isSaving} />
      {student.imagePath && (
        <Button
          type="button"
          variant="outline"
          className="w-full text-destructive hover:text-destructive sm:w-auto sm:self-start"
          disabled={isSaving}
          onClick={() => (isConfirming ? run(() => studentService.removePhoto(student.id), "Foto excluída.") : setIsConfirming(true))}
        >
          <Trash2 /> {isConfirming ? "Confirmar exclusão" : "Excluir foto"}
        </Button>
      )}
    </RecordFormDialog>
  );
}

export function StudentPhotoEditor({ student }: { student: Student }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" className="group relative shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={`Alterar foto de ${student.name}`} onClick={() => setIsOpen(true)}>
        <StudentAvatar name={student.name} imagePath={student.imagePath} className="size-28 text-3xl ring-4 ring-brand/20" />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Camera className="size-6" aria-hidden="true" />
        </span>
      </button>
      {isOpen && <PhotoDialog student={student} onClose={() => setIsOpen(false)} />}
    </>
  );
}
