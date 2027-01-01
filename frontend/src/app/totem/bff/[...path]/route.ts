import { NextResponse } from "next/server";

import { tabletFetch } from "@/features/tablet/server/tabletServer";

const SHARED_IMAGE = /^(logo|cover|exercises\/\d+\/(image|gif))$/;
const ALLOWED = /^(home|session|check-in|events|photo|logo|cover|exercises\/\d+\/(image|gif))$/;

async function proxy(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!ALLOWED.test(path)) return NextResponse.json({ message: "Não encontrado." }, { status: 404 });

  const response = await tabletFetch(path, {
    method: request.method,
    headers: request.method === "POST" ? { "Content-Type": request.headers.get("content-type") ?? "application/json" } : undefined,
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
  });

  return new Response(response.status === 204 ? null : response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
      "Cache-Control": response.ok && SHARED_IMAGE.test(path) ? "private, max-age=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export { proxy as DELETE, proxy as GET, proxy as POST };
