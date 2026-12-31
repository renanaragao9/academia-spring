import type { CommunityComment, CommunityFeedPage, CommunityHighlights, CommunityPost } from "@/features/community/types/communityTypes";
import { api } from "@/lib/api/client";
import type { ApiRequestInit } from "@/lib/api/request";

type Request = <T>(path: string, init?: ApiRequestInit) => Promise<T>;

export function createCommunityApi(request: Request) {
  return {
    highlights: () => request<CommunityHighlights>("community/highlights"),
    list: (before?: number) => request<CommunityFeedPage>(before === undefined ? "community/posts" : `community/posts?before=${before}`),
    publish: (content: string, file: File | null) => {
      const body = new FormData();
      body.append("content", content);
      if (file) body.append("file", file);

      return request<CommunityPost>("community/posts", { method: "POST", body });
    },
    removePost: (id: number) => request<null>(`community/posts/${id}`, { method: "DELETE" }),
    like: (id: number, liked: boolean) => request<{ liked: boolean; likes: number }>(`community/posts/${id}/like`, { method: "PUT", json: { liked } }),
    comments: (id: number) => request<CommunityComment[]>(`community/posts/${id}/comments`),
    comment: (id: number, content: string) => request<CommunityComment[]>(`community/posts/${id}/comments`, { method: "POST", json: { content } }),
    removeComment: (id: number) => request<null>(`community/comments/${id}`, { method: "DELETE" }),
  };
}

export type CommunityApi = ReturnType<typeof createCommunityApi>;

export const panelCommunityApi = createCommunityApi(api);
