import type { PublicCompany } from "@/features/landing/types/landingTypes";
import { whatsappUrl } from "@/features/student/utils/studentInsights";
import { onlyDigits } from "@/lib/masks";

const HOSTS = { instagram: "instagram.com", facebook: "facebook.com", youtube: "youtube.com" } as const;

type AddressFields = Pick<PublicCompany, "address" | "number" | "complement" | "neighborhood" | "city" | "state" | "zipCode">;

export const landingPath = (slug: string) => `/academias/${slug}`;

export function photoPath({ slug, photoVersion }: Pick<PublicCompany, "slug" | "photoVersion">): string | null {
  return photoVersion ? `${landingPath(slug)}/foto?v=${photoVersion}` : null;
}

export const landingPhotoPath = (slug: string, name: string) => `${landingPath(slug)}/fotos/${name}`;

export function externalUrl(value: string | null): string | null {
  const text = value?.trim();
  if (!text) return null;

  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);

    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

export function socialUrl(network: keyof typeof HOSTS, value: string | null): string | null {
  const text = value?.trim();
  if (!text) return null;
  if (text.includes("/")) return externalUrl(text);
  if (!/^@?[\w.-]+$/.test(text)) return null;
  if (text.toLowerCase().endsWith(HOSTS[network])) return externalUrl(text);

  const name = text.replace(/^@/, "");

  return `https://www.${HOSTS[network]}/${network === "youtube" ? "@" : ""}${name}`;
}

export function addressLines({ address, number, complement, neighborhood, city, state, zipCode }: AddressFields): string[] {
  return [
    [address, number, complement].filter(Boolean).join(", "),
    [neighborhood, [city, state].filter(Boolean).join("/")].filter(Boolean).join(" · "),
    zipCode ? `CEP ${zipCode}` : "",
  ].filter(Boolean);
}

export function mapsUrl(company: AddressFields & { name: string }): string | null {
  if (!company.address || !company.city) return null;

  const query = [company.name, [company.address, company.number].filter(Boolean).join(", "), company.neighborhood, company.city, company.state].filter(Boolean).join(", ");

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function phoneUrl(phone: string | null): string | null {
  const digits = onlyDigits(phone ?? "");

  return digits.length >= 8 ? `tel:${digits}` : null;
}

export function contactAction({ whatsapp, phone, email }: Pick<PublicCompany, "whatsapp" | "phone" | "email">, message: string): { label: string; href: string } | null {
  const chat = whatsappUrl(whatsapp, message);
  if (chat) return { label: "Falar no WhatsApp", href: chat };

  const call = phoneUrl(phone);
  if (call) return { label: "Ligar para a academia", href: call };

  return email ? { label: "Enviar e-mail", href: `mailto:${email}` } : null;
}

export function structuredData(company: PublicCompany, url: string): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "HealthClub",
    name: company.name,
    url,
    description: company.settings.aboutText ?? company.description ?? undefined,
    telephone: company.phone ?? company.whatsapp ?? undefined,
    email: company.email ?? undefined,
    address: company.address
      ? { "@type": "PostalAddress", streetAddress: [company.address, company.number].filter(Boolean).join(", "), addressLocality: company.city ?? undefined, addressRegion: company.state ?? undefined, postalCode: company.zipCode ?? undefined, addressCountry: "BR" }
      : undefined,
  };

  return JSON.stringify(data).replace(/</g, "\\u003c");
}
