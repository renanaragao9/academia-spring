import type { Metadata } from "next";

import { EnterView } from "@/features/auth/enter/views/EnterView";

export const metadata: Metadata = { title: "Entrar", description: "Entre na sua conta da Academia." };

export default function Page() {
  return <EnterView />;
}
