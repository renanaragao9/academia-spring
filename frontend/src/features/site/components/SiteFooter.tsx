import Link from "next/link";

import { AuthBrand } from "@/components/auth/AuthBrand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { EMAIL_HREF, ENTER_HREF, REGISTER_HREF, SITE_LINKS, STUDENT_HREF, WHATSAPP_HREF } from "@/features/site/utils/siteContent";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/contact";

const COLUMN = "flex flex-col items-start gap-1";
const COLUMN_TITLE = "mb-1 text-sm font-semibold";
const LINK = "py-1 text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline";

const ACCESS = [
  { label: "Entrar no painel", href: ENTER_HREF },
  { label: "Entrar como aluno", href: STUDENT_HREF },
  { label: "Criar conta", href: REGISTER_HREF },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-background px-4 pt-12 pb-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.8fr_1fr_1fr_1.3fr]">
          <div className="col-span-full flex max-w-sm flex-col gap-4 md:col-span-1">
            <AuthBrand />
            <p className="text-sm text-muted-foreground">Sistema para academia de musculação com ficha de treino, avaliação física, mensalidades, app do aluno e totem de check-in.</p>
          </div>
          <nav aria-label="Nesta página" className={COLUMN}>
            <h2 className={COLUMN_TITLE}>Nesta página</h2>
            {SITE_LINKS.map(({ label, href }) => (
              <a key={href} href={href} className={LINK}>
                {label}
              </a>
            ))}
          </nav>
          <nav aria-label="Acesso" className={COLUMN}>
            <h2 className={COLUMN_TITLE}>Acesso</h2>
            {ACCESS.map(({ label, href }) => (
              <Link key={href} href={href} className={LINK}>
                {label}
              </Link>
            ))}
          </nav>
          <address className={`${COLUMN} not-italic max-md:col-span-full`}>
            <h2 className={COLUMN_TITLE}>Contato</h2>
            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className={LINK}>
              WhatsApp {SUPPORT_WHATSAPP}
            </a>
            <a href={EMAIL_HREF} className={LINK}>
              {SUPPORT_EMAIL}
            </a>
          </address>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-6 text-sm text-muted-foreground">
          <p>Desenvolvido por AragaoLabs</p>
          <p className="text-xs">
            Ilustrações dos exercícios adaptadas de{" "}
            <a href="https://github.com/laurentwu/open-exercises-dataset" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              Open Exercises Dataset
            </a>
            , de Laurent Wu (
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              CC BY 4.0
            </a>
            )
          </p>
          <ThemeToggle className="sm:hidden" />
        </div>
      </div>
    </footer>
  );
}
