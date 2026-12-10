"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authService } from "@/lib/auth/authService";

export function LogoutButton() {
  const router = useRouter();

  return (
    <Button
      variant="outline"
      onClick={async () => {
        await authService.logout();
        router.push("/entrar");
        router.refresh();
      }}
    >
      Sair
    </Button>
  );
}
