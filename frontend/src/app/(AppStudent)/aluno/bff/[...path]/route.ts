import { NextResponse } from "next/server";

import { appStudentFetch } from "@/features/AppStudent/server/appStudentServer";

const SHARED_IMAGE = /^(logo|exercises\/\d+\/(image|gif))$/;
const ALLOWED: Record<string, RegExp> = { GET: /^(photo|logo|exercises\/\d+\/(image|gif))$/, PUT: /^(photo|password)$/, DELETE: /^photo$/ };

async function proxy(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!ALLOWED[request.method]?.test(path)) return NextResponse.json({ message: "Não encontrado." }, { status: 404 });

  const hasBody = request.method === "PUT";
  const response = await appStudentFetch(path, {
    method: request.method,
    headers: hasBody ? { "Content-Type": request.headers.get("content-type") ?? "application/json" } : undefined,
    body: hasBody ? await request.arrayBuffer() : undefined,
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

export { proxy as DELETE, proxy as GET, proxy as PUT };
