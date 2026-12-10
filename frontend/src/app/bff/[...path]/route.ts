import { NextResponse } from "next/server";

import { apiBaseUrl } from "@/lib/api/server";
import { clearToken, getToken } from "@/lib/auth/session";

// login e cadastro passam só pelas rotas dedicadas (/bff/auth/enter e /bff/auth/register):
// por aqui o token do backend chegaria ao navegador.
const BLOCKED = ["auth/login", "auth/register"];

async function proxy(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = path.join("/");
  if (BLOCKED.includes(target)) return NextResponse.json({ message: "Não encontrado." }, { status: 404 });

  const url = new URL(request.url);
  const headers = new Headers({ Accept: "application/json" });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  const token = await getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const response = await fetch(`${apiBaseUrl()}/${target}${url.search}`, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  });

  // token expirado ou inválido: limpa o cookie para o próximo acesso cair no login
  if (response.status === 401) await clearToken();

  return new Response(response.status === 204 ? null : response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}

export { proxy as DELETE, proxy as GET, proxy as PATCH, proxy as POST, proxy as PUT };
