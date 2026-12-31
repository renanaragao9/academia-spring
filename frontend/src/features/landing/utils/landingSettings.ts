import type { LandingSection, LandingSettings, PublicCompany, SectionId } from "@/features/landing/types/landingTypes";
import { phoneUrl } from "@/features/landing/utils/landing";
import { normalizeHex } from "@/lib/color";

export const MAX_STATS = 4;
export const MAX_HIGHLIGHTS = 6;
export const MAX_PHOTOS = 12;

const NAV_TITLE_LENGTH = 20;

export const SECTION_INFO: Record<SectionId, { name: string; title: string; anchor: string; empty: string }> = {
  about: { name: "Sobre", title: "Sobre a academia", anchor: "sobre", empty: "Escreva um texto para esta seção aparecer." },
  stats: { name: "Números", title: "Nossos números", anchor: "numeros", empty: "Adicione um número para esta seção aparecer." },
  highlights: { name: "Diferenciais", title: "Por que treinar aqui", anchor: "diferenciais", empty: "Adicione um diferencial para esta seção aparecer." },
  gallery: { name: "Fotos", title: "Conheça o espaço", anchor: "fotos", empty: "Envie uma foto para esta seção aparecer." },
  plans: { name: "Planos", title: "Planos", anchor: "planos", empty: "Cadastre um plano ativo para esta seção aparecer." },
  contact: { name: "Contato", title: "Venha treinar", anchor: "contato", empty: "Preencha endereço, horário ou contato em Configurações para esta seção aparecer." },
};

export const aboutText = ({ settings, description }: Pick<PublicCompany, "settings" | "description">) => settings.aboutText ?? description;

export function hasContent(company: PublicCompany, id: SectionId): boolean {
  const { settings } = company;

  switch (id) {
    case "about":
      return Boolean(aboutText(company));
    case "stats":
      return settings.stats.length > 0;
    case "highlights":
      return settings.highlights.length > 0;
    case "gallery":
      return settings.gallery.length > 0;
    case "plans":
      return company.plans.length > 0;
    case "contact":
      return Boolean(company.address || company.city || company.openingHours || phoneUrl(company.phone) || company.whatsapp || company.email);
  }
}

export const visibleSections = (company: PublicCompany): LandingSection[] => company.settings.sections.filter(({ id, visible }) => visible && hasContent(company, id));

export function navLabel({ id, title }: LandingSection): string {
  return title && title.length <= NAV_TITLE_LENGTH ? title : SECTION_INFO[id].name;
}

export function moveItem<T>(items: T[], index: number, step: -1 | 1): T[] {
  const target = index + step;
  if (target < 0 || target >= items.length) return items;

  const moved = [...items];
  [moved[index], moved[target]] = [moved[target], moved[index]];

  return moved;
}

const blankToNull = (value: string | null) => (value?.trim() ? value : null);

export function tidySettings(settings: LandingSettings): LandingSettings {
  return {
    ...settings,
    headline: blankToNull(settings.headline),
    subtitle: blankToNull(settings.subtitle),
    buttonLabel: blankToNull(settings.buttonLabel),
    aboutText: blankToNull(settings.aboutText),
    color: settings.color ? (normalizeHex(settings.color) ?? settings.color) : null,
    sections: settings.sections.map((section) => ({ ...section, title: blankToNull(section.title), subtitle: blankToNull(section.subtitle) })),
    stats: settings.stats.filter(({ value, label }) => value.trim() || label.trim()),
    highlights: settings.highlights.filter(({ title, text }) => title.trim() || text?.trim()).map((item) => ({ ...item, text: blankToNull(item.text) })),
    gallery: settings.gallery.map((photo) => ({ ...photo, caption: blankToNull(photo.caption) })),
  };
}

export function settingsError({ stats, highlights, color }: LandingSettings): string | null {
  if (stats.some(({ value, label }) => !value.trim() || !label.trim())) return "Em Números, preencha o número e a legenda de cada item.";
  if (highlights.some(({ title }) => !title.trim())) return "Em Diferenciais, preencha o título de cada item.";
  if (color && !normalizeHex(color)) return "Em Aparência, informe uma cor válida, como #ea7a2b.";

  return null;
}
