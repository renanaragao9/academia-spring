import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LandingPage } from "@/features/landing/components/LandingPage";
import { getPublicCompany } from "@/features/landing/server/landingServer";
import { landingPath, landingPhotoPath, photoPath, structuredData } from "@/features/landing/utils/landing";
import { absoluteUrl, clip, pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const company = await getPublicCompany((await params).slug);
  if (!company) return { title: "Página não encontrada", robots: { index: false, follow: false } };

  const place = [company.city, company.state].filter(Boolean).join("/");
  const metadata = pageMetadata({
    title: company.name,
    description: clip(company.settings.subtitle ?? company.settings.aboutText ?? company.description) ?? `${company.name}${place ? ` em ${place}` : ""}: planos, horários e contato.`,
    path: landingPath(company.slug),
    image: company.settings.heroPhoto ? landingPhotoPath(company.slug, company.settings.heroPhoto) : photoPath(company),
  });

  return { ...metadata, title: { absolute: place ? `${company.name} | Academia em ${place}` : company.name }, openGraph: { ...metadata.openGraph, siteName: company.name } };
}

async function LandingContent({ params }: Params) {
  const company = await getPublicCompany((await params).slug);
  if (!company) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(company, absoluteUrl(landingPath(company.slug))) }} />
      <LandingPage company={company} images={{ logo: photoPath(company), photo: (name) => landingPhotoPath(company.slug, name) }} />
    </>
  );
}

export default function CompanyLandingPage({ params }: Params) {
  return (
    <Suspense fallback={null}>
      <LandingContent params={params} />
    </Suspense>
  );
}
