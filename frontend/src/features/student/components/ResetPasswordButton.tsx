"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ResetPasswordDialog } from "@/features/student/components/ResetPasswordDialog";
import type { Student } from "@/features/student/types/studentTypes";

export function ResetPasswordButton({ student }: { student: Student }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" className="h-10 px-4 text-sm" onClick={() => setIsOpen(true)}>
        <KeyRound className="size-4" /> Redefinir senha
      </Button>
      <ResetPasswordDialog student={isOpen ? student : null} onClose={() => setIsOpen(false)} />
    </>
  );
}
