import { ArrowRight, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import dumbbells from "@/components/auth/images/dumbbells.jpg";
import { IconCircle } from "@/components/IconCircle";
import { Button } from "@/components/ui/button";
import { OverviewPreview } from "@/features/site/components/previews/OverviewPreview";
import { WorkoutPreview } from "@/features/site/components/previews/WorkoutPreview";
import { HERO, HIGHLIGHTS, REGISTER_HREF } from "@/features/site/utils/siteContent";

export function SiteHero() {
  return (
    <>
      <section className="dark relative isolate overflow-hidden bg-black text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Image src={dumbbells} alt="" fill preload placeholder="blur" sizes="100vw" className="object-cover object-[50%_52%]" />
          <div className="absolute inset-0 bg-linear-to-r from-black/95 from-20% via-black/75 to-black/55 max-lg:from-black/85 max-lg:to-black/70" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pt-14 pb-28 sm:pt-20 sm:pb-36 lg:grid-cols-[1.05fr_1fr] lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-3xl/tight font-extrabold tracking-tight text-balance sm:text-4xl/tight xl:text-5xl/tight">{HERO.heading}</h1>
            <p className="mt-5 max-w-xl text-base text-white/85 sm:text-lg">{HERO.lead}</p>
            <ul className="mt-6 flex flex-col gap-2.5 text-sm sm:text-base">
              {HERO.bullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="font-semibold">
                <Link href={REGISTER_HREF}>
                  Criar conta da academia <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" className="border-white/40 bg-black/30 text-white hover:bg-white/15">
                <a href="#recursos">Ver o sistema</a>
              </Button>
            </div>
          </div>

          <div className="relative hidden pb-44 lg:block">
            <OverviewPreview className="w-auto lg:mr-10 xl:mr-24" />
            <WorkoutPreview className="absolute right-0 bottom-0 w-56" />
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 w-full max-w-7xl px-4 lg:px-8">
        <ul className="grid gap-px overflow-hidden rounded-sm border bg-border shadow-xl shadow-black/10 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ title, description, icon }) => (
            <li key={title} className="flex items-center gap-3 bg-card p-4 sm:p-5">
              <IconCircle icon={icon} className="size-11 [&_svg]:size-5" />
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
