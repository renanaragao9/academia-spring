import { ArrowRight, Check, CheckCircle2, ChevronDown, Mail, MessageCircle, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";

import dumbbells from "@/components/auth/images/dumbbells.jpg";
import { IconCircle } from "@/components/IconCircle";
import { Button } from "@/components/ui/button";
import { ExercisePreview } from "@/features/site/components/previews/ExercisePreview";
import { FeesPreview } from "@/features/site/components/previews/FeesPreview";
import { ProgressPreview } from "@/features/site/components/previews/ProgressPreview";
import { SheetPreview } from "@/features/site/components/previews/SheetPreview";
import { TabletPreview } from "@/features/site/components/previews/TabletPreview";
import type { SiteShowcaseKey } from "@/features/site/types/siteTypes";
import { ADVANTAGES, COMPARISON, EMAIL_HREF, FAQ, FINAL, MODULES, REGISTER_HREF, SHOWCASE, STEPS, WHATSAPP_HREF } from "@/features/site/utils/siteContent";
import { APP_NAME } from "@/lib/appName";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/contact";
import { cn } from "@/lib/utils";

const PREVIEWS: Record<SiteShowcaseKey, ComponentType<{ className?: string }>> = {
  sheets: SheetPreview,
  app: ExercisePreview,
  tablet: TabletPreview,
  fees: FeesPreview,
  progress: ProgressPreview,
};

const EYEBROW = "text-xs font-semibold tracking-wide text-brand uppercase";

function Heading({ id, eyebrow, intro, children }: { id: string; eyebrow: string; intro?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className={EYEBROW}>{eyebrow}</p>
      <h2 id={id} className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        {children}
      </h2>
      {intro && <p className="mt-3 max-w-2xl text-muted-foreground">{intro}</p>}
    </div>
  );
}

export function Advantages() {
  return (
    <section aria-labelledby="vantagens" className="mx-auto w-full max-w-7xl px-4 py-16 sm:py-20 lg:px-8">
      <Heading id="vantagens" eyebrow="Vantagens">
        O que muda na rotina da sua academia
      </Heading>
      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {ADVANTAGES.map(({ title, description, icon }) => (
          <li key={title} className="flex items-start gap-4">
            <IconCircle icon={icon} className="size-11 [&_svg]:size-5" />
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm/relaxed text-muted-foreground">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Comparison() {
  return (
    <section aria-labelledby="comparacao" className="border-y bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 lg:px-8">
        <Heading id="comparacao" eyebrow="Antes e depois">
          A mesma semana de trabalho, com e sem o sistema
        </Heading>
        <div aria-hidden="true" className="mt-10 hidden grid-cols-[9rem_1fr_1fr] text-sm font-semibold md:grid">
          <span />
          <span className="px-5 py-3 text-muted-foreground">Sem sistema</span>
          <span className="rounded-t-sm bg-primary px-5 py-3 text-primary-foreground">Com o {APP_NAME}</span>
        </div>
        <dl className="flex flex-col gap-4 max-md:mt-10 md:gap-0 md:divide-y md:border-y">
          {COMPARISON.map(({ topic, before, after }) => (
            <div key={topic} className="grid max-md:overflow-hidden max-md:rounded-sm max-md:border md:grid-cols-[9rem_1fr_1fr]">
              <dt className="font-semibold max-md:border-b max-md:p-4 md:self-center">{topic}</dt>
              <dd className="flex items-start gap-2.5 p-4 text-sm/relaxed text-muted-foreground md:px-5">
                <X className="mt-1 size-4 shrink-0 text-destructive" aria-hidden="true" />
                <span>
                  <span className="sr-only">Sem sistema: </span>
                  {before}
                </span>
              </dd>
              <dd className="flex items-start gap-2.5 bg-brand/8 p-4 text-sm/relaxed font-medium md:px-5">
                <Check className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="sr-only">Com o {APP_NAME}: </span>
                  {after}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Showcase() {
  return (
    <section id="recursos" aria-labelledby="recursos-titulo" className="mx-auto w-full max-w-7xl scroll-mt-16 px-4 py-16 sm:py-20 lg:px-8">
      <Heading id="recursos-titulo" eyebrow="Recursos" intro="O professor monta, o aluno treina e a recepção recebe. O que um registra aparece para o outro.">
        Da ficha de treino à mensalidade, no mesmo sistema
      </Heading>
      <div className="mt-14 flex flex-col gap-20 lg:gap-28">
        {SHOWCASE.map(({ key, id, eyebrow, title, description, bullets }, index) => {
          const Preview = PREVIEWS[key];
          const isFlipped = index % 2 === 1;

          return (
            <article key={key} id={id} className={cn("grid scroll-mt-24 items-center gap-10 md:grid-cols-2 lg:gap-16", isFlipped ? "lg:grid-cols-[1.15fr_1fr]" : "lg:grid-cols-[1fr_1.15fr]")}>
              <div className={cn("min-w-0", isFlipped && "md:order-2")}>
                <p className={EYEBROW}>{eyebrow}</p>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-balance">{title}</h3>
                <p className="mt-3 text-muted-foreground">{description}</p>
                <ul className="mt-5 flex flex-col gap-2.5 text-sm">
                  {bullets.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className={cn("relative isolate flex min-w-0 justify-center", isFlipped && "md:order-1")}>
                <div aria-hidden="true" className="absolute -inset-6 -z-10 bg-radial from-brand/20 to-transparent to-70%" />
                <Preview />
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-14 text-center text-sm text-muted-foreground">Telas ilustrativas, com nomes e valores de exemplo.</p>
    </section>
  );
}

export function Modules() {
  return (
    <section aria-labelledby="modulos" className="bg-sidebar py-16 text-sidebar-foreground sm:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <h2 id="modulos" className="max-w-3xl text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {MODULES.length} áreas para cuidar da academia de ponta a ponta
          </h2>
          <p className="mt-3 max-w-2xl text-sidebar-foreground/70">Use todas ou só as que fazem sentido para você.</p>
        </div>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ title, description, icon: Icon }) => (
            <li key={title} className="flex items-start gap-3 rounded-sm border border-sidebar-border bg-sidebar-accent p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-sidebar text-brand" aria-hidden="true">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-0.5 text-sm text-sidebar-foreground/70">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <section id="como-comecar" aria-labelledby="como-comecar-titulo" className="scroll-mt-16 border-b bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 lg:px-8">
        <Heading id="como-comecar-titulo" eyebrow="Como começar">
          Três passos para tirar a academia do papel
        </Heading>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map(({ title, description }, index) => (
            <li key={title} className="flex flex-col gap-3 rounded-sm border bg-background p-6">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
              <p className="text-sm/relaxed text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg" className="w-full font-semibold sm:w-auto">
            <Link href={REGISTER_HREF}>
              Criar conta da academia <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="perguntas" aria-labelledby="perguntas-titulo" className="mx-auto w-full max-w-3xl scroll-mt-16 px-4 py-16 sm:py-20 lg:px-8">
      <Heading id="perguntas-titulo" eyebrow="Dúvidas">
        Perguntas frequentes
      </Heading>
      <div className="mt-10 flex flex-col gap-3">
        {FAQ.map(({ question, answer }) => (
          <details key={question} className="group rounded-sm border bg-card">
            <summary className="flex cursor-pointer list-none items-center gap-4 p-5 font-semibold outline-none hover:text-brand focus-visible:text-brand [&::-webkit-details-marker]:hidden">
              <h3 className="flex-1">{question}</h3>
              <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="px-5 pb-5 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
      <div id="contato" className="mt-10 flex scroll-mt-24 flex-col items-center gap-5 rounded-sm border bg-card p-6 text-center sm:p-8">
        <div>
          <h3 className="text-xl font-bold tracking-tight">Ficou com alguma dúvida?</h3>
          <p className="mt-1 text-muted-foreground">Fale direto com a gente pelo WhatsApp {SUPPORT_WHATSAPP} ou por e-mail.</p>
        </div>
        <div className="flex w-full flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="font-semibold">
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" /> Chamar no WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" size="lg" className="max-sm:px-4">
            <a href={EMAIL_HREF}>
              <Mail aria-hidden="true" /> {SUPPORT_EMAIL}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="chamada-final" className="parallax-scene flex min-h-104 items-center justify-center bg-black px-4 py-20 text-center text-white sm:min-h-136">
      <div aria-hidden="true" className="parallax-photo">
        <Image src={dumbbells} alt="" fill sizes="(max-width: 767px) 200vw, 100vw" className="object-cover object-[50%_90%]" />
      </div>
      <div aria-hidden="true" className="parallax-shade absolute inset-0 -z-10" />
      <div className="parallax-text max-w-2xl max-sm:w-full">
        <h2 id="chamada-final" className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">
          {FINAL.heading}
        </h2>
        <p className="mt-4 text-white/90 sm:text-lg">{FINAL.text}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="font-semibold">
            <Link href={REGISTER_HREF}>
              Criar conta da academia <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" className="border-white/40 bg-black/30 text-white hover:bg-white/15">
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" /> Tirar dúvida no WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
