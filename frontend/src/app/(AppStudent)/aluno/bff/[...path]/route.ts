import { NextResponse } from "next/server";

import { appStudentFetch } from "@/features/AppStudent/server/appStudentServer";

const SHARED_IMAGE = /^(logo|exercises\/\d+\/(image|gif)|community\/posts\/\d+\/image|community\/students\/\d+\/photo)$/;
const ALLOWED: Record<string, RegExp> = {
  GET: /^(photo|logo|exercises\/\d+\/(image|gif)|community\/highlights|community\/posts(\/\d+\/(comments|image))?|community\/students\/\d+\/photo)$/,
  POST: /^community\/posts(\/\d+\/comments)?$/,
  PUT: /^(photo|password|community\/posts\/\d+\/like)$/,
  DELETE: /^(photo|community\/(posts|comments)\/\d+)$/,
};

async function proxy(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/");
  if (!ALLOWED[request.method]?.test(path)) return NextResponse.json({ message: "Não encontrado." }, { status: 404 });

  const hasBody = ["POST", "PUT"].includes(request.method);
  const response = await appStudentFetch(`${path}${new URL(request.url).search}`, {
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

export { proxy as DELETE, proxy as GET, proxy as POST, proxy as PUT };
