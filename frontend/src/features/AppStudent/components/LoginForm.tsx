"use client";

import { Building2, ChevronRight, Loader2, LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";

import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextField } from "@/components/FormFields";
import { InfoNotice } from "@/components/InfoNotice";
import { Button } from "@/components/ui/button";
import { appStudentService } from "@/features/AppStudent/services/appStudentService";
import type { AppStudentCompany } from "@/features/AppStudent/types/appStudentTypes";
import { APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";
import { ApiError } from "@/lib/api/errors";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companies, setCompanies] = useState<AppStudentCompany[]>([]);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);

  async function enter(companyId?: number): Promise<void> {
    setFormError(null);
    setIsEntering(true);
    try {
      const result = await appStudentService.login(email.trim(), password, companyId);
      if (result.companies.length === 0) {
        window.location.replace(APP_STUDENT_HOME);
        return;
      }
      setCompanies(result.companies);
    } catch (caught) {
      setCompanies([]);
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível entrar. Verifique sua internet e tente de novo.");
    }
    setIsEntering(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const found = { email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : "Informe seu e-mail.", password: password ? undefined : "Informe sua senha." };
    setErrors(found);
    if (!found.email && !found.password) void enter();
  }

  if (companies.length > 0) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Em qual academia você quer entrar?</h2>
        {companies.map((company) => (
          <Button key={company.id} type="button" variant="outline" className="h-14 justify-start text-base" disabled={isEntering} onClick={() => void enter(company.id)}>
            <Building2 className="text-brand" /> <span className="min-w-0 flex-1 truncate text-left">{company.name}</span> <ChevronRight />
          </Button>
        ))}
        <Button type="button" variant="ghost" className="h-12" disabled={isEntering} onClick={() => setCompanies([])}>
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {formError && <FormErrorAlert message={formError} />}
      <TextField id="student-email" label="E-mail" placeholder="voce@email.com" className="**:data-[slot=input]:h-12" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" value={email} onChange={setEmail} error={errors.email} disabled={isEntering} />
      <TextField id="student-password" label="Senha" placeholder="Digite sua senha" className="**:data-[slot=input-group]:h-12" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} disabled={isEntering} />
      <Button type="submit" className="h-12 text-base font-bold" disabled={isEntering}>
        {isEntering ? <Loader2 className="animate-spin" /> : <LogIn />} {isEntering ? "Entrando..." : "Entrar"}
      </Button>
      <InfoNotice message="Esqueceu a senha? Peça uma nova na recepção da sua academia." />
    </form>
  );
}
