"use client";

import { Loader2, Send, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthorLine } from "@/features/community/components/AuthorLine";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityComment, CommunityCompany } from "@/features/community/types/communityTypes";
import { excerpt, MAX_COMMENT, stampLabel } from "@/features/community/utils/community";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

interface PostCommentsProps {
  api: CommunityApi;
  postId: number;
  company: CommunityCompany;
  today: string;
  canPublish: boolean;
  canModerate: boolean;
  linksToStudents: boolean;
  onCountChange: (count: number) => void;
}

export function PostComments({ api, postId, company, today, canPublish, canModerate, linksToStudents, onCountChange }: PostCommentsProps) {
  const [comments, setComments] = useState<CommunityComment[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [removing, setRemoving] = useState<CommunityComment | null>(null);

  useEffect(() => {
    let isCurrent = true;
    api.comments(postId).then(
      (found) => isCurrent && setComments(found),
      () => isCurrent && setHasFailed(true),
    );

    return () => {
      isCurrent = false;
    };
  }, [api, postId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSending || !content.trim()) return;

    setIsSending(true);
    try {
      const updated = await api.comment(postId, content.trim());
      setComments(updated);
      setHasFailed(false);
      onCountChange(updated.length);
      setContent("");
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível comentar. Tente de novo.");
    } finally {
      setIsSending(false);
    }
  }

  function handleRemoved(): void {
    const remaining = (comments ?? []).filter(({ id }) => id !== removing?.id);
    setComments(remaining);
    onCountChange(remaining.length);
  }

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      {hasFailed ? (
        <p className="text-sm text-muted-foreground">Não foi possível carregar os comentários.</p>
      ) : comments === null ? (
        <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" aria-label="Carregando comentários" />
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum comentário ainda.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((comment) => (
            <li key={comment.id} className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <AuthorLine author={comment.author} company={company} stamp={stampLabel(comment.createdAt, today)} linksToStudent={linksToStudents} isSmall>
                  <p className="mt-1 whitespace-pre-line wrap-anywhere">{comment.content}</p>
                </AuthorLine>
              </div>
              {(comment.mine || canModerate) && (
                <Button type="button" variant="ghost" size="icon" aria-label="Apagar comentário" onClick={() => setRemoving(comment)}>
                  <Trash2 className="text-muted-foreground" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canPublish && (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input aria-label="Seu comentário" placeholder="Escreva um comentário" maxLength={MAX_COMMENT} className="h-11 rounded-full px-4" value={content} onChange={(event) => setContent(event.target.value)} disabled={isSending} />
          <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" aria-label="Enviar comentário" disabled={isSending || !content.trim()}>
            {isSending ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </form>
      )}

      <DeleteDialog
        name={removing ? excerpt(removing.content) : null}
        title="Apagar comentário"
        warning="O comentário some para todos."
        confirmLabel="Apagar"
        successMessage="Comentário apagado."
        errorMessage="Não foi possível apagar o comentário."
        onConfirm={async () => {
          if (removing) await api.removeComment(removing.id);
        }}
        onDeleted={handleRemoved}
        onOpenChange={(isOpen) => !isOpen && setRemoving(null)}
      />
    </div>
  );
}
