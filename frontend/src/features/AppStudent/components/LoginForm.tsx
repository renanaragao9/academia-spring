"use client";

import { Building2, ChevronRight, Eye, EyeOff, Loader2, LockKeyhole, LogIn, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

import { FormErrorAlert } from "@/components/FormErrorAlert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { appStudentService } from "@/features/AppStudent/services/appStudentService";
import type { AppStudentCompany } from "@/features/AppStudent/types/appStudentTypes";
import { APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";
import { ApiError } from "@/lib/api/errors";
import { useSavingState } from "@/lib/useSavingState";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [companies, setCompanies] = useState<AppStudentCompany[]>([]);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useSavingState();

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
        <h2 className="text-lg font-semibold">Em qual academia você quer entrar?</h2>
        {companies.map((company) => (
          <Button
            key={company.id}
            type="button"
            variant="outline"
            className="h-auto min-h-16 w-full justify-start gap-3 px-4 py-3 text-base whitespace-normal"
            disabled={isEntering}
            onClick={() => void enter(company.id)}
          >
            <Building2 className="text-brand" />
            <span className="min-w-0 flex-1 text-left wrap-anywhere">{company.name}</span>
            <ChevronRight className="text-muted-foreground" />
          </Button>
        ))}
        <Button type="button" variant="ghost" size="lg" className="w-full" disabled={isEntering} onClick={() => setCompanies([])}>
          Voltar
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 max-lg:[@media(max-height:32rem)]:gap-4">
      {formError && <FormErrorAlert message={formError} />}

      <Field data-invalid={Boolean(errors.email)}>
        <FieldLabel htmlFor="student-email" className="text-base">
          E-mail
        </FieldLabel>
        <InputGroup className="h-13 rounded-sm">
          <InputGroupAddon className="pl-3">
            <Mail className="size-5 text-brand" />
          </InputGroupAddon>
          <InputGroupInput
            className="h-full text-base md:text-base"
            id="student-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="voce@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            disabled={isEntering}
          />
        </InputGroup>
        {errors.email && <FieldError>{errors.email}</FieldError>}
      </Field>

      <Field data-invalid={Boolean(errors.password)}>
        <FieldLabel htmlFor="student-password" className="text-base">
          Senha
        </FieldLabel>
        <InputGroup className="h-13 rounded-sm">
          <InputGroupAddon className="pl-3">
            <LockKeyhole className="size-5 text-brand" />
          </InputGroupAddon>
          <InputGroupInput
            className="h-full text-base md:text-base"
            id="student-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            enterKeyHint="go"
            placeholder="Sua senha"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(errors.password)}
            disabled={isEntering}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              className="size-11 rounded-sm"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={showPassword}
              disabled={isEntering}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {errors.password && <FieldError>{errors.password}</FieldError>}
      </Field>

      <Button type="submit" size="lg" className="h-13 w-full text-base font-semibold" disabled={isEntering}>
        {isEntering ? <Loader2 className="animate-spin" /> : <LogIn />}
        {isEntering ? "Entrando..." : "Entrar"}
      </Button>

      <p className="text-center text-sm text-balance text-muted-foreground">Esqueceu a senha? Peça uma nova na recepção da sua academia.</p>
    </form>
  );
}
