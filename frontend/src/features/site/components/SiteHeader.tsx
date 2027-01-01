import Link from "next/link";
import { Suspense } from "react";

import { AuthBrand } from "@/components/auth/AuthBrand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { ENTER_HREF, REGISTER_HREF, SITE_LINKS } from "@/features/site/utils/siteContent";
import { APP_NAME } from "@/lib/appName";
import { getSession } from "@/lib/auth/getCurrentUser";

function VisitorActions() {
  return (
    <>
      <Button asChild variant="outline" size="sm">
        <Link href={ENTER_HREF}>Entrar</Link>
      </Button>
      <Button asChild size="sm" className="max-sm:hidden">
        <Link href={REGISTER_HREF}>Criar conta</Link>
      </Button>
    </>
  );
}

async function AccountActions() {
  const session = await getSession().catch(() => null);
  if (!session) return <VisitorActions />;

  return (
    <Button asChild size="sm">
      <Link href="/app">Abrir painel</Link>
    </Button>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 lg:px-8">
        <Link href="/" aria-label={`${APP_NAME}, início`}>
          <AuthBrand />
        </Link>
        <nav aria-label="Seções da página" className="ml-auto hidden items-center gap-7 text-sm font-medium lg:flex">
          {SITE_LINKS.map(({ label, href }) => (
            <a key={href} href={href} className="text-muted-foreground transition-colors hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          <div className="max-sm:hidden">
            <ThemeToggle />
          </div>
          <Suspense fallback={<VisitorActions />}>
            <AccountActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
