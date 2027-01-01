"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { PhotoPicker } from "@/components/PhotoPicker";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { usePhotoPicker } from "@/lib/usePhotoPicker";

interface PhotoDialogProps {
  title: string;
  name: string;
  imagePath: string | null;
  onUpload: (file: File) => Promise<unknown>;
  onRemove: () => Promise<unknown>;
  onClose: () => void;
  isLogo?: boolean;
}

export function PhotoDialog({ title, name, imagePath, onUpload, onRemove, onClose, isLogo = false }: PhotoDialogProps) {
  const router = useRouter();
  const picker = usePhotoPicker();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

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
    savePhoto();
  }

  function savePhoto(): void {
    if (isSaving || !picker.crop) return;
    run(async () => {
      const cropped = await picker.cropped();
      if (cropped) await onUpload(cropped);
    }, "Foto atualizada.");
  }

  return (
    <RecordFormDialog open onOpenChange={(open) => !open && onClose()} title={title} description={name} className="sm:max-w-2xl" isSaving={isSaving} formError={formError} onSubmit={handleSubmit}>
      <PhotoPicker id="profile-photo" picker={picker} currentUrl={imagePath} disabled={isSaving} isSaving={isSaving} onConfirm={savePhoto} canFit={isLogo} hasWebcam={!isLogo} />
      {imagePath && !picker.photo && (
        <Button
          type="button"
          variant="outline"
          className="w-full text-destructive hover:text-destructive sm:w-auto sm:self-end"
          disabled={isSaving}
          onClick={() => (isConfirming ? run(onRemove, "Foto excluída.") : setIsConfirming(true))}
        >
          <Trash2 /> {isConfirming ? "Confirmar exclusão" : "Excluir foto"}
        </Button>
      )}
    </RecordFormDialog>
  );
}
