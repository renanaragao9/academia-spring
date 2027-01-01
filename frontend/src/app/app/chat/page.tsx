import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { ChatManager } from "@/features/chat/components/ChatManager";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { getStudents } from "@/features/student/server/studentServer";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";

export const metadata = { title: "Chat" };

async function ChatContent() {
  await connection();
  const { permissions, company } = await getPanelContext();
  if (!company || !can(permissions, "chat.view")) redirect("/app");
  const students = can(permissions, "students.view") ? await getStudents({ search: "" }) : [];

  return (
    <ChatManager
      students={students.filter(({ isActive }) => isActive).map(({ id, name, imagePath }) => ({ id, name, imagePath }))}
      today={brazilTodayIso(new Date())}
      permissions={{ canSend: can(permissions, "chat.create"), canUpdate: can(permissions, "chat.update"), canDelete: can(permissions, "chat.delete") }}
    />
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[calc(100dvh-6.5rem)] w-full" />}>
      <ChatContent />
    </Suspense>
  );
}
