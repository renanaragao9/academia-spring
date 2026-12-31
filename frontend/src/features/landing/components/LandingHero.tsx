import { Clock, Dumbbell, MapPin } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { UserAvatar } from "@/features/user/components/UserAvatar";

interface LandingHeroProps {
  company: PublicCompany;
  imagePath: string | null;
  photoUrl: string | null;
  hasPlans: boolean;
  contact: { label: string; href: string } | null;
}

export function LandingHero({ company, imagePath, photoUrl, hasPlans, contact }: LandingHeroProps) {
  const place = [company.neighborhood, [company.city, company.state].filter(Boolean).join("/")].filter(Boolean).join(", ");
  const title = company.settings.headline ?? company.name;

  return (
    <section className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        <svg className="absolute inset-y-0 right-0 h-full w-[44%] text-brand" viewBox="0 0 460 800" preserveAspectRatio="none">
          <path d="M 80 0 C 55 150, 0 320, 40 480 C 80 640, 110 730, 70 800 L 460 800 L 460 0 Z" fill="currentColor" />
        </svg>
        <Dumbbell className="absolute -right-12 -bottom-12 size-80 -rotate-12 text-brand-foreground opacity-15" strokeWidth={1} />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:min-h-[34rem] lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          {photoUrl && <Image src={photoUrl} alt="" width={960} height={720} unoptimized priority className="aspect-4/3 w-full rounded-lg object-cover lg:hidden" />}
          {photoUrl ? null : imagePath ? <Image src={imagePath} alt="" width={96} height={96} unoptimized priority className="size-24 rounded-full object-cover ring-4 ring-brand/30 lg:hidden" /> : <UserAvatar name={company.name} imagePath={null} className="size-24 ring-4 ring-brand/30 **:data-[slot=avatar-fallback]:text-3xl lg:hidden" />}
          <h1 className="text-4xl font-bold tracking-tight text-balance wrap-anywhere sm:text-5xl lg:text-6xl">{title}</h1>
          {company.settings.subtitle && <p className="max-w-xl whitespace-pre-line text-lg text-muted-foreground wrap-break-word">{company.settings.subtitle}</p>}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {contact && (
              <Button asChild className="h-12 px-6 text-base">
                <a href={contact.href} target="_blank" rel="noopener noreferrer">
                  {company.settings.buttonLabel ?? contact.label}
                </a>
              </Button>
            )}
            {hasPlans && (
              <Button asChild variant="outline" className="h-12 px-6 text-base">
                <a href="#planos">Ver planos</a>
              </Button>
            )}
          </div>
          {(place || company.openingHours) && (
            <ul className="flex flex-col gap-2 text-muted-foreground">
              {place && (
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-brand" aria-hidden="true" /> {place}
                </li>
              )}
              {company.openingHours && (
                <li className="flex items-start gap-2">
                  <Clock className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" /> <span className="whitespace-pre-line">{company.openingHours}</span>
                </li>
              )}
            </ul>
          )}
        </div>
        <div className="hidden justify-center pl-12 lg:flex">
          {photoUrl ? <Image src={photoUrl} alt="" width={960} height={1200} unoptimized priority className="aspect-4/5 w-full max-w-sm rounded-xl object-cover shadow-xl" /> : imagePath ? <Image src={imagePath} alt="" width={576} height={576} unoptimized priority className="size-72 rounded-full object-cover shadow-xl" /> : <UserAvatar name={company.name} imagePath={null} className="size-72 shadow-xl **:data-[slot=avatar-fallback]:text-7xl" />}
        </div>
      </div>
    </section>
  );
}
