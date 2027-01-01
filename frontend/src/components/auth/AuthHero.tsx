import Image from "next/image";

import { AuthBrand } from "@/components/auth/AuthBrand";
import dumbbells from "@/components/auth/images/dumbbells.jpg";

interface AuthHeroProps {
  lead?: string;
}

export function AuthHero({ lead = "Alunos, fichas de treino, avaliações e mensalidades da sua academia em um só lugar." }: AuthHeroProps) {
  return (
    <div className="dark relative flex h-full flex-col justify-between overflow-hidden bg-background p-10 text-white xl:p-14">
      <Image src={dumbbells} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 55vw, 1px" className="object-cover object-[50%_75%]" />
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-black/60" aria-hidden="true" />

      <AuthBrand className="relative" />

      <div className="relative flex max-w-xl flex-col gap-4">
        <p className="text-4xl leading-tight font-bold tracking-tight text-balance xl:text-5xl">Toda a gestão da sua academia em um só lugar.</p>
        <p className="max-w-md text-lg text-white/80">{lead}</p>
      </div>
    </div>
  );
}
