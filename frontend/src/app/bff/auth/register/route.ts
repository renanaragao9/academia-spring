import { authProxy } from "@/lib/auth/authProxy";

export const POST = (request: Request) => authProxy(request, "register");
