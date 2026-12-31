import { CONFIGURATION_TEXT_FIELDS, type Configuration, type ConfigurationFormValues } from "@/features/configuration/types/configurationTypes";
import { normalizeHex } from "@/lib/color";

export function configurationToForm(configuration: Configuration | null): ConfigurationFormValues {
  return Object.fromEntries(CONFIGURATION_TEXT_FIELDS.map((field) => [field, configuration?.[field] ?? ""])) as ConfigurationFormValues;
}

export function toConfigurationPayload(values: ConfigurationFormValues, current: Configuration | null) {
  const texts = Object.fromEntries(CONFIGURATION_TEXT_FIELDS.map((field) => [field, values[field].trim() || null]));

  return { ...texts, name: values.name.trim(), primaryColor: normalizeHex(values.primaryColor), logo: current?.logo ?? null, favicon: current?.favicon ?? null, landingConfig: current?.landingConfig ?? null };
}

export type ConfigurationErrors = { name?: string; email?: string; primaryColor?: string };

export function validateConfiguration(values: ConfigurationFormValues): ConfigurationErrors {
  const errors: ConfigurationErrors = {};
  if (!values.name.trim()) errors.name = "Informe o nome da academia.";
  if (values.email.trim() && !/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "E-mail inválido.";
  if (values.primaryColor.trim() && !normalizeHex(values.primaryColor)) errors.primaryColor = "Cor inválida. Use o formato #ea7a2b.";

  return errors;
}
