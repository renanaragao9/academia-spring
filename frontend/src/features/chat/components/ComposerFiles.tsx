"use client";

import { X } from "lucide-react";
import Image from "next/image";

import { useFilePreview } from "@/components/FileDropzone";
import { Hint } from "@/components/ui/tooltip";
import { FileBadge } from "@/features/chat/components/AttachmentView";
import { formatSize } from "@/features/chat/utils/chat";

function ComposerFile({ file, onRemove }: { file: File; onRemove: () => void }) {
  const preview = useFilePreview(file);

  return (
    <li className="relative flex w-52 shrink-0 items-center gap-2.5 rounded-xl border bg-card p-2">
      {preview ? <Image src={preview} alt="" width={44} height={44} unoptimized className="size-11 shrink-0 rounded-lg object-cover" /> : <FileBadge name={file.name} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{file.name}</span>
        <span className="text-xs text-muted-foreground">{formatSize(file.size)}</span>
      </span>
      <Hint label={`Remover ${file.name}`}>
        <button type="button" onClick={onRemove} aria-label={`Remover ${file.name}`} className="absolute -top-2 -right-2 grid size-7 cursor-pointer place-items-center rounded-full border bg-card shadow-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
          <X className="size-4" />
        </button>
      </Hint>
    </li>
  );
}

export function ComposerFiles({ files, onRemove }: { files: readonly File[]; onRemove: (index: number) => void }) {
  if (files.length === 0) return null;

  return (
    <ul aria-label="Arquivos para enviar" className="flex shrink-0 gap-3 overflow-x-auto border-t bg-muted/30 px-4 pt-4 pb-3">
      {files.map((file, index) => (
        <ComposerFile key={`${index}-${file.name}-${file.size}`} file={file} onRemove={() => onRemove(index)} />
      ))}
    </ul>
  );
}
