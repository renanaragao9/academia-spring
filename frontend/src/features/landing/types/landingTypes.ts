export type SectionId = "about" | "stats" | "highlights" | "gallery" | "plans" | "contact";
export type LandingTheme = "system" | "light" | "dark";
export type LandingFont = "geist" | "poppins" | "montserrat" | "nunito" | "oswald";

export interface LandingSection {
  id: SectionId;
  visible: boolean;
  title: string | null;
  subtitle: string | null;
}

export interface LandingStat {
  value: string;
  label: string;
}

export interface LandingHighlight {
  title: string;
  text: string | null;
}

export interface LandingPhoto {
  name: string;
  caption: string | null;
}

export interface LandingSettings {
  published: boolean;
  headline: string | null;
  subtitle: string | null;
  buttonLabel: string | null;
  heroPhoto: string | null;
  aboutText: string | null;
  color: string | null;
  theme: LandingTheme;
  font: LandingFont;
  showPrices: boolean;
  sections: LandingSection[];
  stats: LandingStat[];
  highlights: LandingHighlight[];
  gallery: LandingPhoto[];
}

export interface Landing {
  company: PublicCompany;
  logoPath: string | null;
}

export interface LandingImages {
  logo: string | null;
  photo: (name: string) => string;
}

export interface PublicPlan {
  id: number;
  name: string;
  description: string | null;
  amount: number | null;
  periodDays: number | null;
}

export interface PublicCompany {
  slug: string;
  name: string;
  settings: LandingSettings;
  description: string | null;
  openingHours: string | null;
  primaryColor: string | null;
  photoVersion: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  zipCode: string | null;
  address: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  plans: PublicPlan[];
}
