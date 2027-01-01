"use client";

import { Loader2, MessagesSquare, RefreshCw, SquarePen, WifiOff, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/features/community/components/PostCard";
import { PostComposer } from "@/features/community/components/PostComposer";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityCompany, CommunityFeedPage, CommunityPost } from "@/features/community/types/communityTypes";
import { excerpt } from "@/features/community/utils/community";

interface CommunityFeedProps {
  api: CommunityApi;
  company: CommunityCompany;
  today: string;
  placeholder: string;
  canPublish?: boolean;
  canLike?: boolean;
  canModerate?: boolean;
  linksToStudents?: boolean;
  onNoticesChange: () => void;
}

export function CommunityFeed({ api, company, today, placeholder, canPublish = true, canLike = true, canModerate = false, linksToStudents = false, onNoticesChange }: CommunityFeedProps) {
  const [feed, setFeed] = useState<CommunityFeedPage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreFailed, setHasMoreFailed] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [removing, setRemoving] = useState<CommunityPost | null>(null);

  useEffect(() => {
    let isCurrent = true;
    api.list().then(
      (page) => {
        if (!isCurrent) return;
        setFeed(page);
        setHasFailed(false);
      },
      () => isCurrent && setHasFailed(true),
    );

    return () => {
      isCurrent = false;
    };
  }, [api, attempt]);

  const changePosts = (change: (posts: CommunityPost[]) => CommunityPost[]) => setFeed((current) => ({ nextBefore: current?.nextBefore ?? null, posts: change(current?.posts ?? []) }));

  async function loadMore(): Promise<void> {
    const before = feed?.nextBefore;
    if (isLoadingMore || before === null || before === undefined) return;

    setIsLoadingMore(true);
    setHasMoreFailed(false);
    try {
      const page = await api.list(before);
      setFeed((current) => {
        const known = new Set(current?.posts.map(({ id }) => id));

        return { posts: [...(current?.posts ?? []), ...page.posts.filter(({ id }) => !known.has(id))], nextBefore: page.nextBefore };
      });
    } catch {
      setHasMoreFailed(true);
    } finally {
      setIsLoadingMore(false);
    }
  }

  const onReachEnd = useEffectEvent(() => void loadMore());
  const nextBefore = feed?.nextBefore ?? null;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || nextBefore === null || hasMoreFailed) return;

    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onReachEnd(), { rootMargin: "400px" });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [nextBefore, hasMoreFailed]);

  function handlePublished(post: CommunityPost): void {
    changePosts((posts) => [post, ...posts]);
    setIsComposing(false);
    if (post.author.staff) onNoticesChange();
  }

  return (
    <div className="flex flex-col gap-4">
      {canPublish && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3" data-tour="community-compose">
            <h2 className="text-lg font-bold">Publicações</h2>
            <Button type="button" variant={isComposing ? "outline" : "default"} className="h-11 font-bold max-sm:w-full" aria-expanded={isComposing} onClick={() => setIsComposing((current) => !current)}>
              {isComposing ? <X /> : <SquarePen />} {isComposing ? "Fechar" : "Criar publicação"}
            </Button>
          </div>
          {isComposing && <PostComposer api={api} placeholder={placeholder} onPublished={handlePublished} />}
        </>
      )}

      {hasFailed && (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
          <EmptyState icon={WifiOff} title="Não foi possível carregar a comunidade" size="compact" />
          <Button type="button" variant="outline" onClick={() => setAttempt((current) => current + 1)}>
            <RefreshCw /> Tentar de novo
          </Button>
        </div>
      )}
      {!feed && !hasFailed && (
        <>
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </>
      )}
      {feed?.posts.length === 0 && !hasFailed && <EmptyState icon={MessagesSquare} title="Nenhuma publicação ainda" description={canPublish ? "Que tal ser o primeiro a publicar?" : undefined} />}

      {feed?.posts.map((post) => (
        <PostCard
          key={post.id}
          api={api}
          post={post}
          company={company}
          today={today}
          canLike={canLike}
          canPublish={canPublish}
          canModerate={canModerate}
          linksToStudents={linksToStudents}
          onChange={(changes) => changePosts((posts) => posts.map((item) => (item.id === post.id ? { ...item, ...changes } : item)))}
          onRemove={() => setRemoving(post)}
        />
      ))}

      <div ref={sentinelRef} aria-hidden="true" />
      {isLoadingMore && <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-label="Carregando mais publicações" />}
      {hasMoreFailed && (
        <Button type="button" variant="outline" className="h-12" onClick={() => void loadMore()}>
          <RefreshCw /> Carregar mais publicações
        </Button>
      )}

      <DeleteDialog
        name={removing ? excerpt(removing.content) || "Foto" : null}
        title="Apagar publicação"
        warning="A publicação some para todos, com os comentários e as curtidas."
        confirmLabel="Apagar"
        successMessage="Publicação apagada."
        errorMessage="Não foi possível apagar a publicação."
        onConfirm={async () => {
          if (removing) await api.removePost(removing.id);
        }}
        onDeleted={() => {
          changePosts((posts) => posts.filter(({ id }) => id !== removing?.id));
          if (removing?.author.staff) onNoticesChange();
        }}
        onOpenChange={(isOpen) => !isOpen && setRemoving(null)}
      />
    </div>
  );
}
