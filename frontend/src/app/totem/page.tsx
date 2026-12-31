import { Suspense } from "react";

import { TabletApp } from "@/features/tablet/components/TabletApp";
import { TabletUnavailable } from "@/features/tablet/components/TabletUnavailable";
import { getTabletHome } from "@/features/tablet/server/tabletServer";

export const metadata = { title: "Totem", robots: { index: false, follow: false } };

async function TabletContent() {
  const home = await getTabletHome();
  if (home.status === "inactive") return <TabletUnavailable title="Este totem não está ativado" description="Entre com a conta da equipe e ative o aparelho em Totem dos alunos." canActivate />;
  if (home.status === "unavailable") return <TabletUnavailable title="Totem indisponível" description={home.message} />;

  return <TabletApp initialCompany={home.company} />;
}

export default function TabletPage() {
  return (
    <Suspense fallback={null}>
      <TabletContent />
    </Suspense>
  );
}
