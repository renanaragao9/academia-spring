import { FAQ, MODULES, SITE_TITLE } from "@/features/site/utils/siteContent";
import { APP_LOGO } from "@/lib/brand";
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from "@/lib/contact";
import { onlyDigits } from "@/lib/masks";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export function siteStructuredData(): string {
  const url = absoluteUrl("/");

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${url}#organization`,
        name: SITE_NAME,
        url,
        logo: absoluteUrl(APP_LOGO),
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", telephone: `+55${onlyDigits(SUPPORT_WHATSAPP)}`, email: SUPPORT_EMAIL, areaServed: "BR", availableLanguage: "pt-BR" },
      },
      { "@type": "WebSite", "@id": `${url}#website`, name: SITE_NAME, url, inLanguage: "pt-BR", publisher: { "@id": `${url}#organization` } },
      { "@type": "WebPage", "@id": `${url}#webpage`, name: SITE_TITLE, description: SITE_DESCRIPTION, url, inLanguage: "pt-BR", isPartOf: { "@id": `${url}#website` } },
      {
        "@type": "SoftwareApplication",
        name: SITE_NAME,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url,
        description: SITE_DESCRIPTION,
        inLanguage: "pt-BR",
        audience: { "@type": "Audience", audienceType: "Academias de musculação e estúdios" },
        featureList: MODULES.map(({ title }) => title),
      },
      { "@type": "FAQPage", mainEntity: FAQ.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
    ],
  };

  return JSON.stringify(data).replace(/</g, "\\u003c");
}
