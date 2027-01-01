import { NextResponse } from "next/server";

import { appStudentFetch } from "@/features/AppStudent/server/appStudentServer";

const SHARED_IMAGE = /^(logo|exercises\/\d+\/(image|gif)|community\/posts\/\d+\/image|community\/students\/\d+\/photo)$/;
const CHAT_FILE = /^chat\/attachments\/\d+$/;
const ALLOWED: Record<string, RegExp> = {
  GET: /^(photo|logo|exercises\/\d+\/(image|gif)|chat\/(ticket|unread|presence|gifs|messages(\/\d+)?|attachments\/\d+)|community\/highlights|community\/posts(\/\d+\/(comments|image))?|community\/students\/\d+\/photo|notifications)$/,
  POST: /^(check-in|events|chat\/(messages|gif)|community\/posts(\/\d+\/comments)?)$/,
  PUT: /^(photo|password|chat\/(read|pin|messages\/\d+(\/reaction)?)|community\/posts\/\d+\/like|notifications\/(read|\d+\/read))$/,
  DELETE: /^(photo|chat\/messages\/\d+|community\/(posts|comments)\/\d+)$/,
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
      "Cache-Control": response.ok && (SHARED_IMAGE.test(path) || CHAT_FILE.test(path)) ? "private, max-age=3600" : "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(CHAT_FILE.test(path) && { "Content-Disposition": response.headers.get("content-disposition") ?? "attachment" }),
    },
  });
}

export { proxy as DELETE, proxy as GET, proxy as POST, proxy as PUT };
