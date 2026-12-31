import "server-only";

import { cache } from "react";

import type { Landing, PublicCompany } from "@/features/landing/types/landingTypes";
import { ApiError } from "@/lib/api/errors";
import { apiBaseUrl, apiServer } from "@/lib/api/server";

const publicUrl = (slug: string) => `${apiBaseUrl()}/public/companies/${encodeURIComponent(slug)}`;

export async function getLanding(): Promise<Landing | null> {
  try {
    return await apiServer<Landing>("configurations/landing");
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return null;
    throw error;
  }
}

export const getPublicCompany = cache(async (slug: string): Promise<PublicCompany | null> => {
  const response = await fetch(publicUrl(slug), { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Página da academia respondeu ${response.status}.`);

  return (await response.json()) as PublicCompany;
});

export function getLandingPhoto(slug: string, name: string): Promise<Response> {
  return fetch(`${publicUrl(slug)}/photos/${encodeURIComponent(name)}`, { cache: "no-store" });
}

export function photoResponse(photo: Response): Response {
  if (!photo.ok) return new Response(null, { status: photo.status === 404 ? 404 : 502 });

  return new Response(photo.body, {
    headers: {
      "Content-Type": photo.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function getPublicPhoto(slug: string): Promise<Response> {
  return fetch(`${publicUrl(slug)}/photo`, { cache: "no-store" });
}
