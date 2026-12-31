import { useState, type Dispatch, type SetStateAction } from "react";

import { validateMedia } from "@/lib/media";
import { cropPhoto, type PhotoCrop } from "@/lib/photoCrop";

export interface PhotoPickerState {
  photo: File | null;
  crop: PhotoCrop | null;
  confirmed: File | null;
  error: string | undefined;
  setCrop: Dispatch<SetStateAction<PhotoCrop | null>>;
  setError: (message: string) => void;
  choose: (file: File | null) => void;
  refuse: () => void;
  confirm: () => Promise<void>;
  adjust: () => void;
  cropped: () => Promise<File | null>;
}

export function usePhotoPicker(): PhotoPickerState {
  const [photo, setPhoto] = useState<File | null>(null);
  const [crop, setCrop] = useState<PhotoCrop | null>(null);
  const [confirmed, setConfirmed] = useState<File | null>(null);
  const [error, setError] = useState<string | undefined>();

  function choose(file: File | null): void {
    const invalid = validateMedia("image", file);
    setPhoto(invalid ? null : file);
    setCrop(null);
    setConfirmed(null);
    setError(invalid);
  }

  function refuse(): void {
    choose(null);
    setError("Não foi possível abrir essa imagem. Escolha outra.");
  }

  async function cropped(): Promise<File | null> {
    return confirmed ?? (photo && crop ? cropPhoto(photo, crop) : null);
  }

  async function confirm(): Promise<void> {
    try {
      setConfirmed(await cropped());
    } catch {
      refuse();
    }
  }

  return { photo, crop, confirmed, error, setCrop, setError, choose, refuse, confirm, adjust: () => setConfirmed(null), cropped };
}
