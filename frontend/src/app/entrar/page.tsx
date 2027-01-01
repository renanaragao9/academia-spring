import type { Metadata } from "next";

import { APP_NAME } from "@/lib/appName";
import { EnterView } from "@/features/auth/enter/views/EnterView";

export const metadata: Metadata = { title: "Entrar", description: `Entre na sua conta da ${APP_NAME}.` };

export default function Page() {
  return <EnterView />;
}
