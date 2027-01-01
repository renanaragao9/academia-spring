import { SiteFooter } from "@/features/site/components/SiteFooter";
import { SiteHeader } from "@/features/site/components/SiteHeader";
import { SiteHero } from "@/features/site/components/SiteHero";
import { Advantages, Comparison, FinalCta, Faq, Modules, Showcase, Steps } from "@/features/site/components/SiteSections";
import { siteStructuredData } from "@/features/site/utils/siteStructuredData";

export function SitePage() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteStructuredData() }} />
      <SiteHeader />
      <main className="flex-1">
        <SiteHero />
        <Advantages />
        <Comparison />
        <Showcase />
        <Modules />
        <Steps />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
