import { Globe } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getConfiguration } from "@/features/configuration/server/configurationServer";
import { LandingEditor } from "@/features/landing/components/LandingEditor";
import { getLanding } from "@/features/landing/server/landingServer";
import { landingPath } from "@/features/landing/utils/landing";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { absoluteUrl } from "@/lib/seo";

export const metadata = { title: "Página institucional" };

async function LandingContent() {
  const { permissions, company } = await getPanelContext();
  if (!can(permissions, "configurations.view")) redirect("/app");

  const [landing, configuration] = await Promise.all([getLanding(), getConfiguration()]);

  if (!landing || !configuration) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-sm border bg-card pb-6">
        <EmptyState icon={Globe} title="Salve as configurações da academia antes de criar a página" />
        <Button asChild>
          <Link href="/app/configuracoes">Ir para Configurações</Link>
        </Button>
      </div>
    );
  }

  const checklist = [
    { label: "Imagem da academia", isDone: Boolean(company?.imagePath) },
    { label: "Descrição", isDone: Boolean(configuration.description) },
    { label: "Horário de funcionamento", isDone: Boolean(configuration.openingHours) },
    { label: "WhatsApp", isDone: Boolean(configuration.whatsapp) },
    { label: "Telefone", isDone: Boolean(configuration.phone) },
    { label: "E-mail", isDone: Boolean(configuration.email) },
    { label: "Endereço", isDone: Boolean(configuration.address && configuration.city) },
    { label: "Redes sociais", isDone: Boolean(configuration.instagram || configuration.facebook || configuration.youtube) },
    { label: "Cor principal", isDone: Boolean(configuration.primaryColor) },
  ];

  return <LandingEditor landing={landing} url={absoluteUrl(landingPath(landing.company.slug))} checklist={checklist} canUpdate={can(permissions, "configurations.update")} />;
}

export default function LandingSettingsPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Página institucional</h1>
        <p className="text-muted-foreground">Edite a página pública da academia e veja o resultado na prévia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <LandingContent />
      </Suspense>
    </>
  );
}
