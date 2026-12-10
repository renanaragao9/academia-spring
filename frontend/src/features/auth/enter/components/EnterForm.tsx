"use client";

import Link from "next/link";

import { CredentialsForm } from "@/components/auth/CredentialsForm";
import { authService } from "@/lib/auth/authService";

export function EnterForm() {
  return (
    <CredentialsForm
      authenticate={authService.enter}
      defaultDestination="/app"
      areaPrefix="/app"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Não tem conta?{" "}
          <Link href="/cadastro" className="font-semibold text-primary hover:underline">
            Cadastre-se
          </Link>
        </p>
      }
    />
  );
}
