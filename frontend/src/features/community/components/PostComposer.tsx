"use client";

import { ImagePlus, Loader2, Send, X } from "lucide-react";
import Image from "next/image";
import { useId, useState, type ChangeEvent, type FormEvent } from "react";

import { useFilePreview } from "@/components/FileDropzone";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityPost } from "@/features/community/types/communityTypes";
import { MAX_POST } from "@/features/community/utils/community";
import { ApiError } from "@/lib/api/errors";
import { MEDIA_TYPES, validateMedia } from "@/lib/media";
import { resizePhoto } from "@/lib/resizePhoto";

interface PostComposerProps {
  api: CommunityApi;
  placeholder: string;
  onPublished: (post: CommunityPost) => void;
}

export function PostComposer({ api, placeholder, onPublished }: PostComposerProps) {
  const fileId = useId();
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const preview = useFilePreview(file);
  const canPublish = !isPublishing && (content.trim() !== "" || file !== null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const chosen = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!chosen) return;
    if (!MEDIA_TYPES.image.includes(chosen.type)) {
      setError(validateMedia("image", chosen) ?? null);
      return;
    }

    setError(null);
    try {
      setFile(await resizePhoto(chosen));
    } catch {
      setError("Não foi possível abrir essa imagem. Escolha outra.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!canPublish) return;

    setError(null);
    setIsPublishing(true);
    try {
      onPublished(await api.publish(content.trim(), file));
      setContent("");
      setFile(null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Não foi possível publicar. Tente de novo.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <Textarea aria-label="Nova publicação" placeholder={placeholder} maxLength={MAX_POST} value={content} onChange={(event) => setContent(event.target.value)} disabled={isPublishing} className="max-h-60 min-h-20" />

      {preview && (
        <div className="relative w-fit">
          <Image src={preview} alt="Foto escolhida" width={320} height={240} unoptimized className="h-auto max-h-60 w-auto max-w-full rounded-lg border" />
          <Button type="button" size="icon" variant="secondary" className="absolute top-2 right-2 rounded-full" aria-label="Tirar a foto" disabled={isPublishing} onClick={() => setFile(null)}>
            <X />
          </Button>
        </div>
      )}
      {error && <FormErrorAlert message={error} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input id={fileId} type="file" accept={MEDIA_TYPES.image.join(",")} className="peer sr-only" disabled={isPublishing} onChange={handleFile} />
        <Button asChild variant="outline" className="h-11 cursor-pointer peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
          <label htmlFor={fileId}>
            <ImagePlus /> {file ? "Trocar foto" : "Foto"}
          </label>
        </Button>
        <Button type="submit" className="h-11 grow px-5 font-bold sm:grow-0" disabled={!canPublish}>
          {isPublishing ? <Loader2 className="animate-spin" /> : <Send />} {isPublishing ? "Publicando..." : "Publicar"}
        </Button>
      </div>
    </form>
  );
}
