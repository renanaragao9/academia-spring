"use client";

import { Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { onboardingService } from "@/features/onboarding/services/onboardingService";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

export function FinishOnboardingButton({ isComplete }: { isComplete: boolean }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  async function handleFinish(): Promise<void> {
    setIsSaving(true);
    try {
      await onboardingService.finish();
      toast.success(isComplete ? "Primeiros passos concluídos." : "Primeiros passos ocultos. A lista continua na Ajuda desta tela.");
      router.refresh();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível fechar os primeiros passos.");
      setIsSaving(false);
    }
  }

  return (
    <Button variant={isComplete ? "default" : "ghost"} className="h-10 px-4 text-sm" onClick={handleFinish} disabled={isSaving}>
      {isSaving ? <Loader2 className="animate-spin" /> : isComplete && <Check />}
      {isComplete ? "Concluir" : "Ocultar"}
    </Button>
  );
}
