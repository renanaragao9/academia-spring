"use client";

import { Building2, Globe, MapPin, Phone, StickyNote, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { configurationService } from "@/features/configuration/services/configurationService";
import type { Configuration, ConfigurationFormValues, ConfigurationTextField } from "@/features/configuration/types/configurationTypes";
import { configurationToForm, toConfigurationPayload, validateConfiguration } from "@/features/configuration/utils/configurationDisplay";
import { ApiError } from "@/lib/api/errors";

function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <h2 className="flex items-center gap-2 text-sm font-semibold">
      <Icon className="size-4 text-brand" aria-hidden="true" />
      {children}
    </h2>
  );
}

interface ConfigurationFormProps {
  configuration: Configuration | null;
  canSave: boolean;
}

export function ConfigurationForm({ configuration, canSave }: ConfigurationFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ConfigurationFormValues>(configurationToForm(configuration));
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const text = (field: ConfigurationTextField, label: string, extra: { placeholder?: string; required?: boolean; type?: string } = {}) => (
    <TextField id={`config-${field}`} label={label} value={values[field]} onChange={(value) => setValues((current) => ({ ...current, [field]: value }))} error={field === "name" || field === "email" ? errors[field] : undefined} disabled={isSaving || !canSave} {...extra} />
  );

  const area = (field: ConfigurationTextField, label: string) => (
    <TextAreaField id={`config-${field}`} label={label} value={values[field]} onChange={(value) => setValues((current) => ({ ...current, [field]: value }))} disabled={isSaving || !canSave} />
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateConfiguration(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      const payload = toConfigurationPayload(values, configuration);
      if (configuration) await configurationService.update(configuration.id, payload);
      else await configurationService.store(payload);

      toast.success("Configurações salvas.");
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar as configurações. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  const section = "flex flex-col gap-4 rounded-sm border p-4";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className={section}>
        <SectionTitle icon={Building2}>Academia</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("name", "Nome", { required: true })}
          {text("cnpj", "CNPJ")}
          {text("email", "E-mail")}
          {text("openingHours", "Horário de funcionamento", { placeholder: "Seg a sex, 6h às 22h" })}
        </div>
        {area("description", "Descrição")}
      </section>

      <section className={section}>
        <SectionTitle icon={Phone}>Contato</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          {text("phone", "Telefone")}
          {text("whatsapp", "WhatsApp")}
          {text("emergencyPhone", "Telefone de emergência")}
        </div>
      </section>

      <section className={section}>
        <SectionTitle icon={MapPin}>Endereço</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-2">{text("zipCode", "CEP")}</div>
          <div className="sm:col-span-3">{text("address", "Rua")}</div>
          <div className="sm:col-span-1">{text("number", "Número")}</div>
          <div className="sm:col-span-2">{text("complement", "Complemento")}</div>
          <div className="sm:col-span-2">{text("neighborhood", "Bairro")}</div>
          <div className="sm:col-span-1">{text("city", "Cidade")}</div>
          <div className="sm:col-span-1">{text("state", "UF")}</div>
        </div>
      </section>

      <section className={section}>
        <SectionTitle icon={Globe}>Presença online</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("website", "Site")}
          {text("instagram", "Instagram")}
          {text("facebook", "Facebook")}
          {text("youtube", "YouTube")}
          {text("primaryColor", "Cor principal", { placeholder: "#0f172a" })}
        </div>
      </section>

      <section className={section}>
        <SectionTitle icon={StickyNote}>Observações internas</SectionTitle>
        {area("notes", "Observações")}
      </section>

      {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}
      {canSave && (
        <Button type="submit" className="self-start" disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar"}
        </Button>
      )}
    </form>
  );
}
