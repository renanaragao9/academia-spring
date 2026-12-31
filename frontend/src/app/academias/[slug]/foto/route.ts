import { getPublicPhoto, photoResponse } from "@/features/landing/server/landingServer";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return photoResponse(await getPublicPhoto((await params).slug));
}
