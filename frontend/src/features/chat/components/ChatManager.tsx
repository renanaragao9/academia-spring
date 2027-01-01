"use client";

import { Camera, Maximize2, MessageCircle, Mic, Minimize2, Plus, Smile } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConversationList } from "@/features/chat/components/ConversationList";
import { StudentPickerDialog } from "@/features/chat/components/StudentPickerDialog";
import { StudentThread, type ChatPermissions } from "@/features/chat/components/StudentThread";
import { MAX_FORWARD } from "@/features/chat/constants/chatConstants";
import { useConversations } from "@/features/chat/hooks/useConversations";
import { forwardMessage } from "@/features/chat/services/chatApi";
import type { ChatMessage, ChatPerson } from "@/features/chat/types/chatTypes";
import { ApiError } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

const TIPS = [
  { icon: Smile, text: "Responda com emojis, GIFs e reações." },
  { icon: Camera, text: "Arraste ou cole fotos e arquivos na conversa." },
  { icon: Mic, text: "Com o campo vazio, o microfone grava um áudio." },
];

interface ChatManagerProps {
  students: ChatPerson[];
  today: string;
  permissions: ChatPermissions;
}

function select(studentId: number | null): void {
  window.history.replaceState(null, "", studentId === null ? "/app/chat" : `/app/chat?aluno=${studentId}`);
}

export function ChatManager({ students, today, permissions }: ChatManagerProps) {
  const { conversations, reload } = useConversations();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [forwarding, setForwarding] = useState<ChatMessage | null>(null);
  const requested = Number(useSearchParams().get("aluno"));
  const conversation = conversations?.find(({ studentId }) => studentId === requested);
  const selected: ChatPerson | null = conversation ? { id: conversation.studentId, name: conversation.name, imagePath: conversation.imagePath } : (students.find(({ id }) => id === requested) ?? null);
  const canStart = permissions.canSend && students.length > 0;
  const canReply = permissions.canSend && (conversation?.active ?? true);

  useEffect(() => {
    if (!isExpanded) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("[role=dialog], [role=menu]")) setIsExpanded(false);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  async function forward(studentIds: number[]): Promise<void> {
    if (!forwarding || !selected) return;
    try {
      await forwardMessage(selected.id, forwarding.id, studentIds);
      toast.success(studentIds.length === 1 ? "Mensagem encaminhada." : `Mensagem encaminhada para ${studentIds.length} alunos.`);
      setForwarding(null);
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível encaminhar.");
    }
  }

  return (
    <div className={cn("grid overflow-hidden bg-card lg:grid-cols-[22rem_minmax(0,1fr)]", isExpanded ? "fixed inset-0 z-40 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]" : "h-[calc(100dvh-5.5rem)] min-h-96 rounded-xl border sm:h-[calc(100dvh-6.5rem)]")}>
      <section aria-label="Conversas" data-tour="chat-list" className={cn("flex min-h-0 flex-col lg:border-r", selected && "max-lg:hidden")}>
        <div className="flex h-18 shrink-0 items-center gap-2 border-b px-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/15 text-brand">
            <MessageCircle className="size-5" aria-hidden="true" />
          </span>
          <h1 className="flex-1 text-xl font-extrabold">Chat</h1>
          <Button type="button" size="icon" variant="ghost" className="rounded-full" title={isExpanded ? "Recolher (Esc)" : "Tela cheia"} aria-label={isExpanded ? "Recolher chat" : "Abrir chat em tela cheia"} onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? <Minimize2 /> : <Maximize2 />}
          </Button>
          {canStart && (
            <Button type="button" size="icon" className="rounded-full" title="Nova conversa" aria-label="Nova conversa" onClick={() => setIsStarting(true)}>
              <Plus />
            </Button>
          )}
        </div>
        <ConversationList conversations={conversations} selectedId={selected?.id ?? null} today={today} canUpdate={permissions.canUpdate} onSelect={select} onChanged={reload} />
      </section>

      <section aria-label="Mensagens da conversa" data-tour="chat-thread" className={cn("flex min-h-0 min-w-0 flex-col", !selected && "max-lg:hidden")}>
        {selected ? (
          <StudentThread key={selected.id} student={selected} today={today} permissions={{ ...permissions, canSend: canReply }} onBack={() => select(null)} onForward={canStart ? setForwarding : undefined} />
        ) : (
          <div className="m-auto flex max-w-md flex-col items-center gap-4 p-6 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-brand/15 text-brand">
              <MessageCircle className="size-10" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-extrabold">Escolha uma conversa</h2>
              <p className="text-muted-foreground">O aluno vê as respostas com o nome da academia.</p>
            </div>
            {canStart && (
              <Button type="button" onClick={() => setIsStarting(true)}>
                <Plus /> Nova conversa
              </Button>
            )}
            <ul className="flex flex-col gap-2 text-left text-sm text-muted-foreground">
              {TIPS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5">
                  <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" /> {text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {isStarting && (
        <StudentPickerDialog
          title="Nova conversa"
          description="Escolha o aluno para conversar."
          students={students}
          onPick={([id]) => {
            setIsStarting(false);
            select(id);
          }}
          onClose={() => setIsStarting(false)}
        />
      )}
      {forwarding && <StudentPickerDialog title="Encaminhar mensagem" description={`Escolha até ${MAX_FORWARD} alunos.`} students={students.filter(({ id }) => id !== selected?.id)} limit={MAX_FORWARD} confirmLabel="Encaminhar" onPick={forward} onClose={() => setForwarding(null)} />}
    </div>
  );
}
