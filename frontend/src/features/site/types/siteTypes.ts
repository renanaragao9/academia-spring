import type { LucideIcon } from "lucide-react";

export interface SitePoint {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface SiteComparison {
  topic: string;
  before: string;
  after: string;
}

export type SiteShowcaseKey = "sheets" | "app" | "tablet" | "fees" | "progress";

export interface SiteShowcase {
  key: SiteShowcaseKey;
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
}

export interface SiteStep {
  title: string;
  description: string;
}

export interface SiteFaq {
  question: string;
  answer: string;
}
