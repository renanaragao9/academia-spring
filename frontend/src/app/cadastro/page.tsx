import type { Metadata } from "next";

import { RegisterView } from "@/features/auth/register/views/RegisterView";

export const metadata: Metadata = { title: "Criar conta", description: "Cadastre sua academia." };

export default function Page() {
  return <RegisterView />;
}
