export const CONFIGURATION_TEXT_FIELDS = [
  "name", "cnpj", "email", "phone", "whatsapp", "emergencyPhone", "zipCode", "address", "number", "complement", "neighborhood", "city", "state",
  "website", "instagram", "facebook", "youtube", "primaryColor", "description", "notes", "openingHours",
] as const;

export type ConfigurationTextField = (typeof CONFIGURATION_TEXT_FIELDS)[number];

export type Configuration = { id: number; logo: string | null; favicon: string | null; landingConfig: Record<string, unknown> | null } & Record<ConfigurationTextField, string | null>;

export type ConfigurationFormValues = Record<ConfigurationTextField, string>;
