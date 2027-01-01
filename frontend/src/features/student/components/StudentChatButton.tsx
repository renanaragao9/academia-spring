"use client";

import { MessagesSquare } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { draftKey, readStoredText, writeStoredText } from "@/features/chat/hooks/useStoredText";

export function StudentChatButton({ studentId, label, text }: { studentId: number; label: string; text: string }) {
  function suggest(): void {
    const key = draftKey(String(studentId));
    if (!readStoredText("sessionStorage", key)) writeStoredText("sessionStorage", key, text);
  }

  return (
    <Button asChild variant="outline" className="h-11 gap-2 border-brand/50 px-4 text-brand hover:text-brand">
      <Link href={`/app/chat?aluno=${studentId}`} onClick={suggest}>
        <MessagesSquare aria-hidden="true" /> {label}
      </Link>
    </Button>
  );
}
