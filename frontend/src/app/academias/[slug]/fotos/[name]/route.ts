import { getLandingPhoto, photoResponse } from "@/features/landing/server/landingServer";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; name: string }> }) {
  const { slug, name } = await params;

  return photoResponse(await getLandingPhoto(slug, name));
}
