import { PageTitle } from "@/components/PageTitle";
import { PanelNotifications } from "@/features/notifications/components/PanelNotifications";

export const metadata = { title: "Notificações" };

export default function Page() {
  return (
    <>
      <PageTitle title="Notificações" description="Avisos da academia que pedem sua atenção." />
      <PanelNotifications />
    </>
  );
}
