import { CONFIGURATION_TEXT_FIELDS, type Configuration, type ConfigurationFormValues } from "@/features/configuration/types/configurationTypes";

export function configurationToForm(configuration: Configuration | null): ConfigurationFormValues {
  return Object.fromEntries(CONFIGURATION_TEXT_FIELDS.map((field) => [field, configuration?.[field] ?? ""])) as ConfigurationFormValues;
}

export function toConfigurationPayload(values: ConfigurationFormValues, current: Configuration | null) {
  const texts = Object.fromEntries(CONFIGURATION_TEXT_FIELDS.map((field) => [field, values[field].trim() || null]));

  return { ...texts, name: values.name.trim(), logo: current?.logo ?? null, favicon: current?.favicon ?? null, landingConfig: current?.landingConfig ?? null };
}

export function validateConfiguration(values: ConfigurationFormValues): { name?: string; email?: string } {
  const errors: { name?: string; email?: string } = {};
  if (!values.name.trim()) errors.name = "Informe o nome da academia.";
  if (values.email.trim() && !/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "E-mail inválido.";

  return errors;
}
