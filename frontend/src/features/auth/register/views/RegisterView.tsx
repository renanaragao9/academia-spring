import { FreshOnVisit } from "@/components/FreshOnVisit";
import { AuthHero } from "@/components/auth/AuthHero";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/features/auth/register/components/RegisterForm";

export function RegisterView() {
  return (
    <AuthShell
      signedInDestination="/app"
      hero={<AuthHero lead="Crie a conta da sua academia e comece a cadastrar alunos e fichas de treino." />}
      title="Criar conta"
      description="Cadastre sua academia e o administrador."
      cardClassName="max-w-xl"
    >
      <FreshOnVisit>
        <RegisterForm />
      </FreshOnVisit>
    </AuthShell>
  );
}
