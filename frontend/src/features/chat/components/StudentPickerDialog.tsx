"use client";

import { Check, Loader2, Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ChatPerson } from "@/features/chat/types/chatTypes";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import { filterByName } from "@/lib/search";
import { cn } from "@/lib/utils";

const MAX_VISIBLE = 50;

interface StudentPickerDialogProps {
  title: string;
  description: string;
  students: readonly ChatPerson[];
  limit?: number;
  confirmLabel?: string;
  onPick: (ids: number[]) => Promise<void> | void;
  onClose: () => void;
}

export function StudentPickerDialog({ title, description, students, limit = 1, confirmLabel, onPick, onClose }: StudentPickerDialogProps) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const found = filterByName(students, text);

  function toggle(id: number): void {
    if (limit === 1) void onPick([id]);
    else if (picked.includes(id)) setPicked(picked.filter((item) => item !== id));
    else if (picked.length < limit) setPicked([...picked, id]);
  }

  async function confirm(): Promise<void> {
    setIsSaving(true);
    await onPick(picked);
    setIsSaving(false);
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input autoFocus value={text} onChange={(event) => setText(event.target.value)} placeholder="Buscar aluno" aria-label="Buscar aluno" className="pl-9" />
        </div>
        <ul className="flex h-72 flex-col gap-1 overflow-y-auto">
          {found.length === 0 && <li className="p-6 text-center text-muted-foreground">Nenhum aluno encontrado.</li>}
          {found.slice(0, MAX_VISIBLE).map((student) => {
            const isPicked = picked.includes(student.id);

            return (
              <li key={student.id}>
                <button type="button" aria-pressed={limit > 1 ? isPicked : undefined} disabled={isSaving || (limit > 1 && !isPicked && picked.length >= limit)} onClick={() => toggle(student.id)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50", isPicked && "bg-brand/10")}>
                  <StudentAvatar name={student.name} imagePath={student.imagePath} className="size-10" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{student.name}</span>
                  {isPicked && <Check className="size-5 text-brand" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
          {found.length > MAX_VISIBLE && <li className="p-3 text-center text-sm text-muted-foreground">Digite o nome para ver outros alunos.</li>}
        </ul>
        {confirmLabel && (
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="button" disabled={isSaving || picked.length === 0} onClick={() => void confirm()}>
              {isSaving && <Loader2 className="animate-spin" />} {confirmLabel} {picked.length > 0 && `(${picked.length})`}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
