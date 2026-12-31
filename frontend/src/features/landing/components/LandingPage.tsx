import { Check, Clock, Mail, MapPin, MessageCircle, Navigation, Phone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { IconCircle } from "@/components/IconCircle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { LandingHero } from "@/features/landing/components/LandingHero";
import type { LandingImages, LandingSection, PublicCompany, PublicPlan } from "@/features/landing/types/landingTypes";
import { addressLines, contactAction, externalUrl, mapsUrl, phoneUrl, socialUrl } from "@/features/landing/utils/landing";
import { LANDING_FONTS } from "@/features/landing/utils/landingFonts";
import { aboutText, navLabel, SECTION_INFO, visibleSections } from "@/features/landing/utils/landingSettings";
import { BrandStyle } from "@/features/panel/components/BrandStyle";
import { whatsappUrl } from "@/features/student/utils/studentInsights";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { brandCss, brandThemes } from "@/lib/brandTheme";
import { formatBrl } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

const CONTAINER = "mx-auto w-full max-w-6xl px-4 sm:px-6";

function PlanCard({ plan, company }: { plan: PublicPlan; company: PublicCompany }) {
  const action = contactAction(company, `Olá! Tenho interesse no plano ${plan.name} da ${company.name}.`);

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-6">
      <h3 className="text-lg font-semibold wrap-break-word">{plan.name}</h3>
      {company.settings.showPrices && plan.amount !== null && <p className="text-3xl font-bold tracking-tight">{formatBrl(plan.amount)}</p>}
      {plan.periodDays !== null && plan.periodDays > 0 && <p className="text-muted-foreground">Válido por {plural(plan.periodDays, "dia")}</p>}
      {plan.description && <p className="whitespace-pre-line text-muted-foreground wrap-break-word">{plan.description}</p>}
      {action && (
        <Button asChild variant="outline" className="mt-auto h-11">
          <a href={action.href} target="_blank" rel="noopener noreferrer">
            Quero este plano
          </a>
        </Button>
      )}
    </li>
  );
}

function ContactItem({ icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <IconCircle icon={icon} className="size-11 [&_svg]:size-5" />
      <div className="min-w-0">
        <h3 className="font-semibold">{label}</h3>
        <div className="text-muted-foreground wrap-break-word">{children}</div>
      </div>
    </li>
  );
}

function ContactList({ company }: { company: PublicCompany }) {
  const address = addressLines(company);
  const maps = mapsUrl(company);
  const phone = phoneUrl(company.phone);
  const chat = whatsappUrl(company.whatsapp, `Olá! Vi a página da ${company.name} e quero saber mais.`);

  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {address.length > 0 && (
        <ContactItem icon={MapPin} label="Endereço">
          {address.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {maps && (
            <a href={maps} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 font-medium text-brand hover:underline">
              <Navigation className="size-4" aria-hidden="true" /> Como chegar
            </a>
          )}
        </ContactItem>
      )}
      {company.openingHours && (
        <ContactItem icon={Clock} label="Horário">
          <p className="whitespace-pre-line">{company.openingHours}</p>
        </ContactItem>
      )}
      {chat && (
        <ContactItem icon={MessageCircle} label="WhatsApp">
          <a href={chat} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {company.whatsapp}
          </a>
        </ContactItem>
      )}
      {phone && (
        <ContactItem icon={Phone} label="Telefone">
          <a href={phone} className="hover:underline">
            {company.phone}
          </a>
        </ContactItem>
      )}
      {company.email && (
        <ContactItem icon={Mail} label="E-mail">
          <a href={`mailto:${company.email}`} className="hover:underline">
            {company.email}
          </a>
        </ContactItem>
      )}
    </ul>
  );
}

function SectionBody({ id, company, images }: { id: LandingSection["id"]; company: PublicCompany; images: LandingImages }) {
  const { stats, highlights, gallery } = company.settings;

  switch (id) {
    case "about":
      return <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed text-muted-foreground wrap-break-word">{aboutText(company)}</p>;
    case "stats":
      return (
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-muted-foreground wrap-break-word">{stat.label}</dt>
              <dd className="text-4xl font-bold tracking-tight text-brand wrap-anywhere sm:text-5xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "highlights":
      return (
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item, index) => (
            <li key={index} className="flex gap-4">
              <IconCircle icon={Check} className="size-11 [&_svg]:size-5" />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold wrap-break-word">{item.title}</h3>
                {item.text && <p className="whitespace-pre-line text-muted-foreground wrap-break-word">{item.text}</p>}
              </div>
            </li>
          ))}
        </ul>
      );
    case "gallery":
      return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((photo) => (
            <li key={photo.name}>
              <figure className="flex flex-col gap-2">
                <Image src={images.photo(photo.name)} alt={photo.caption ?? `Foto da ${company.name}`} width={800} height={600} unoptimized className="aspect-4/3 w-full rounded-lg object-cover" />
                {photo.caption && <figcaption className="text-sm text-muted-foreground wrap-break-word">{photo.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      );
    case "plans":
      return (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {company.plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} company={company} />
          ))}
        </ul>
      );
    case "contact":
      return <ContactList company={company} />;
  }
}

function pageStyle({ settings, primaryColor }: PublicCompany): CSSProperties {
  const family = LANDING_FONTS[settings.font].family;
  const themes = settings.theme === "system" ? null : brandThemes(settings.color ?? primaryColor);

  return {
    ...(family && { fontFamily: family, "--font-geist-sans": family }),
    ...(settings.theme !== "system" && { colorScheme: settings.theme, ...themes?.[settings.theme] }),
  } as CSSProperties;
}

export function LandingPage({ company, images }: { company: PublicCompany; images: LandingImages }) {
  const { settings } = company;
  const css = settings.theme === "system" ? brandCss(settings.color ?? company.primaryColor) : null;
  const contact = contactAction(company, `Olá! Vi a página da ${company.name} e quero saber mais.`);
  const sections = visibleSections(company);
  const links = [
    { label: "Instagram", href: socialUrl("instagram", company.instagram) },
    { label: "Facebook", href: socialUrl("facebook", company.facebook) },
    { label: "YouTube", href: socialUrl("youtube", company.youtube) },
    { label: "Site", href: externalUrl(company.website) },
  ].filter((link): link is { label: string; href: string } => link.href !== null);

  return (
    <div className={cn("flex flex-1 flex-col bg-background text-foreground", settings.theme === "dark" && "dark", settings.theme === "light" && "theme-light")} style={pageStyle(company)}>
      {css && <BrandStyle css={css} />}

      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className={`${CONTAINER} flex h-16 items-center gap-4`}>
          <a href="#inicio" className="flex min-w-0 items-center gap-3 font-semibold">
            <UserAvatar name={company.name} imagePath={images.logo} className="size-10" />
            <span className="truncate">{company.name}</span>
          </a>
          <nav aria-label="Seções da página" className="ml-auto hidden items-center gap-6 text-sm md:flex">
            {sections.map((section) => (
              <a key={section.id} href={`#${SECTION_INFO[section.id].anchor}`} className="text-muted-foreground transition-colors hover:text-foreground">
                {navLabel(section)}
              </a>
            ))}
          </nav>
          {settings.theme === "system" && (
            <div className="ml-auto shrink-0 md:ml-0">
              <ThemeToggle />
            </div>
          )}
        </div>
      </header>

      <main id="inicio" className="flex-1 scroll-mt-16">
        <LandingHero company={company} imagePath={images.logo} photoUrl={settings.heroPhoto && images.photo(settings.heroPhoto)} hasPlans={sections.some(({ id }) => id === "plans")} contact={contact} />

        {sections.map((section, index) => (
          <section key={section.id} id={SECTION_INFO[section.id].anchor} className={cn("scroll-mt-16 border-t py-16 sm:py-20", index % 2 === 0 ? "bg-background" : "bg-muted")}>
            <div className={`${CONTAINER} flex flex-col gap-8`}>
              <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold tracking-tight text-balance wrap-break-word">{section.title ?? SECTION_INFO[section.id].title}</h2>
                {section.subtitle && <p className="max-w-prose text-lg text-muted-foreground wrap-break-word">{section.subtitle}</p>}
              </div>
              <SectionBody id={section.id} company={company} images={images} />
            </div>
          </section>
        ))}
      </main>

      <footer className="border-t bg-background py-8">
        <div className={`${CONTAINER} flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row`}>
          <p className="font-medium text-foreground">{company.name}</p>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/entrar" className="hover:text-foreground hover:underline">
                Área da equipe
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
