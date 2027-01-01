import type { Metadata } from "next";

import { APP_NAME } from "@/lib/appName";
import { RegisterView } from "@/features/auth/register/views/RegisterView";

export const metadata: Metadata = { title: "Criar conta", description: `Cadastre sua academia no ${APP_NAME} e comece a controlar alunos, mensalidades e fichas de treino.` };

export default function Page() {
  return <RegisterView />;
}
