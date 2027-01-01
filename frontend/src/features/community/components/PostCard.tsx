"use client";

import { Heart, MessageCircle, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/tooltip";
import { AuthorLine } from "@/features/community/components/AuthorLine";
import { ImageLightbox } from "@/features/community/components/ImageLightbox";
import { PostComments } from "@/features/community/components/PostComments";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityCompany, CommunityPost } from "@/features/community/types/communityTypes";
import { authorIdentity, isLongText, stampLabel } from "@/features/community/utils/community";
import { ApiError } from "@/lib/api/errors";
import { plural } from "@/lib/plural";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const DOUBLE_TAP_MS = 250;

interface PostCardProps {
  api: CommunityApi;
  post: CommunityPost;
  company: CommunityCompany;
  today: string;
  canLike: boolean;
  canPublish: boolean;
  canModerate: boolean;
  linksToStudents: boolean;
  onChange: (changes: Partial<CommunityPost>) => void;
  onRemove: () => void;
}

export function PostCard({ api, post, company, today, canLike, canPublish, canModerate, linksToStudents, onChange, onRemove }: PostCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [burst, setBurst] = useState(0);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLong = isLongText(post.content);

  useEffect(
    () => () => {
      if (openTimer.current) clearTimeout(openTimer.current);
      openTimer.current = null;
    },
    [],
  );

  async function toggleLike(): Promise<void> {
    const previous = { liked: post.liked, likes: post.likes };
    setIsLiking(true);
    onChange({ liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) });
    try {
      onChange(await api.like(post.id, !previous.liked));
    } catch (caught) {
      onChange(previous);
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível curtir. Tente de novo.");
    } finally {
      setIsLiking(false);
    }
  }

  function handleImageClick(): void {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
      if (!canLike) return;
      if (!post.liked && !isLiking) void toggleLike();
      setBurst((current) => current + 1);
      return;
    }
    openTimer.current = setTimeout(() => {
      openTimer.current = null;
      setIsZoomed(true);
    }, DOUBLE_TAP_MS);
  }

  const text = post.content && (
    <div className="px-4">
      <p className={cn("whitespace-pre-line wrap-anywhere", isLong && !isExpanded && "line-clamp-6")}>{post.content}</p>
      {isLong && (
        <button type="button" onClick={() => setIsExpanded((current) => !current)} className="mt-1 cursor-pointer rounded-sm text-sm font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
          {isExpanded ? "Ver menos" : "Ver mais"}
        </button>
      )}
    </div>
  );

  return (
    <article className={cn("flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl border bg-card py-4", post.author.staff && "border-2 border-brand")}>
      <div className="flex items-start gap-2 px-4">
        <div className="min-w-0 flex-1">
          <AuthorLine author={post.author} company={company} stamp={stampLabel(post.createdAt, today)} linksToStudent={linksToStudents} />
        </div>
        {(post.mine || canModerate) && (
          <Button type="button" variant="ghost" size="icon" aria-label="Apagar publicação" onClick={onRemove}>
            <Trash2 className="text-muted-foreground" />
          </Button>
        )}
      </div>

      {!post.imagePath && text}
      {post.imagePath && (
        <button type="button" onClick={handleImageClick} aria-label="Ampliar foto da publicação" className="relative block w-full cursor-zoom-in touch-manipulation border-y bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset">
          <Image src={post.imagePath} alt="Foto da publicação" width={1200} height={900} unoptimized className="h-auto max-h-[70dvh] w-full object-contain" />
          {burst > 0 && <Heart key={burst} aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto size-24 animate-out fill-brand text-brand delay-300 duration-500 fill-mode-forwards fade-out" />}
        </button>
      )}

      <div className="flex items-center gap-1 px-2">
        <Hint label={post.liked ? "Descurtir" : "Curtir"}>
          <Button type="button" variant="ghost" className="h-11 gap-2 text-base" aria-pressed={post.liked} aria-label={`${post.liked ? "Descurtir" : "Curtir"}, ${plural(post.likes, "curtida")}`} disabled={!canLike || isLiking} onClick={toggleLike}>
            <Heart className={cn("size-6", post.liked && "fill-brand text-brand")} /> {post.likes}
          </Button>
        </Hint>
        <Hint label="Comentários">
          <Button type="button" variant="ghost" className="h-11 gap-2 text-base" aria-expanded={isOpen} aria-label={`Comentários, ${post.comments}`} onClick={() => setIsOpen((current) => !current)}>
            <MessageCircle className="size-6" /> {post.comments}
          </Button>
        </Hint>
      </div>

      {post.imagePath && text}
      {isOpen && (
        <div className="px-4">
          <PostComments api={api} postId={post.id} company={company} today={today} canPublish={canPublish} canModerate={canModerate} linksToStudents={linksToStudents} onCountChange={(comments) => onChange({ comments })} />
        </div>
      )}
      {isZoomed && post.imagePath && <ImageLightbox imagePath={post.imagePath} title={authorIdentity(post.author, company).name} onClose={() => setIsZoomed(false)} />}
    </article>
  );
}
