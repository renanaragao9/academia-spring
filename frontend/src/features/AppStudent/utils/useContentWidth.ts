import { usePathname } from "next/navigation";

export function useContentWidth(): string {
  return usePathname() === "/aluno/comunidade" ? "max-w-6xl" : "max-w-2xl";
}
