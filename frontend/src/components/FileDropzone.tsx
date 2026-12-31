"use client";

import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type DragEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  id: string;
  label: string;
  accept: string[];
  hint: string;
  file: File | null;
  currentUrl?: string | null;
  onChange: (file: File | null) => void;
  error?: string;
  disabled?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function useFilePreview(file: File | null): string | null {
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPreview({ file, url: String(reader.result) });
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  return preview && preview.file === file ? preview.url : null;
}

export function FileDropzone({ id, label, accept, hint, file, currentUrl, onChange, error, disabled = false }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const filePreview = useFilePreview(file);
  const preview = file ? filePreview : (currentUrl ?? null);

  function handleDragOver(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>): void {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (!disabled && dropped) onChange(dropped);
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <span className="text-sm font-medium">{label}</span>
      <label
        htmlFor={id}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed border-input p-4 text-center transition-colors hover:border-brand hover:bg-brand/5 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          isDragging && "border-brand bg-brand/10",
          error && "border-destructive",
          disabled && "pointer-events-none cursor-not-allowed opacity-50",
        )}
      >
        <Upload className="size-6 text-brand" aria-hidden="true" />
        <span className="text-sm">{isDragging ? "Solte o arquivo aqui" : "Arraste ou clique para escolher"}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
        <input
          id={id}
          type="file"
          className="sr-only"
          accept={accept.join(",")}
          aria-label={label}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) onChange(chosen);
            event.target.value = "";
          }}
        />
      </label>
      {error && <FieldError>{error}</FieldError>}
      {(file || preview) && (
        <div className="flex flex-col gap-2 rounded-sm border p-2">
          {preview && <Image src={preview} alt={`Pré-visualização de ${label}`} width={240} height={160} unoptimized className="h-40 w-full rounded-sm bg-white object-contain" />}
          <div className="flex min-h-8 items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-muted-foreground">{file ? `${file.name} · ${formatSize(file.size)}` : "Arquivo atual"}</p>
            {file && (
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remover ${file.name}`} disabled={disabled} onClick={() => onChange(null)}>
                <X />
              </Button>
            )}
          </div>
        </div>
      )}
    </Field>
  );
}
