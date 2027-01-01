import type { Metadata } from "next";

import { APP_NAME } from "@/lib/appName";
import { EnterView } from "@/features/auth/enter/views/EnterView";

export const metadata: Metadata = { title: "Entrar", description: `Entre na sua conta do ${APP_NAME}, o sistema para academia com app do aluno e totem.` };

export default function Page() {
  return <EnterView />;
}
