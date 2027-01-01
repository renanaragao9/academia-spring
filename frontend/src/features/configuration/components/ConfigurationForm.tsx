"use client";

import { Building2, Globe, MapPin, Phone, StickyNote, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { CepField } from "@/components/CepField";
import { ColorField } from "@/components/ColorField";
import { TextAreaField, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { configurationService } from "@/features/configuration/services/configurationService";
import type { Configuration, ConfigurationFormValues, ConfigurationTextField } from "@/features/configuration/types/configurationTypes";
import { configurationToForm, toConfigurationPayload, validateConfiguration, type ConfigurationErrors } from "@/features/configuration/utils/configurationDisplay";
import { ApiError } from "@/lib/api/errors";
import type { CepAddress } from "@/lib/cep";
import { toast } from "@/lib/toast";

function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <h2 className="flex items-center gap-2 text-sm font-semibold">
      <span className="flex size-8 items-center justify-center rounded-full bg-brand/15">
        <Icon className="size-4 text-brand" aria-hidden="true" />
      </span>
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
  const [errors, setErrors] = useState<ConfigurationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const text = (field: ConfigurationTextField, label: string, extra: { placeholder?: string; required?: boolean; type?: string } = {}) => (
    <TextField id={`config-${field}`} label={label} value={values[field]} onChange={(value) => setValues((current) => ({ ...current, [field]: value }))} error={field === "name" || field === "email" ? errors[field] : undefined} disabled={isSaving || !canSave} {...extra} />
  );

  const area = (field: ConfigurationTextField, label: string, placeholder?: string) => (
    <TextAreaField id={`config-${field}`} label={label} value={values[field]} onChange={(value) => setValues((current) => ({ ...current, [field]: value }))} disabled={isSaving || !canSave} placeholder={placeholder} />
  );

  function fillAddress(found: CepAddress): void {
    setValues((current) => ({
      ...current,
      zipCode: found.zipCode,
      address: found.address || current.address,
      neighborhood: found.neighborhood || current.neighborhood,
      city: found.city,
      state: found.state,
    }));
  }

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
      <section className={section} data-tour="config-company">
        <SectionTitle icon={Building2}>Academia</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("name", "Nome", { placeholder: "Nome da academia", required: true })}
          {text("cnpj", "CNPJ", { placeholder: "00.000.000/0000-00" })}
          {text("email", "E-mail", { placeholder: "contato@academia.com" })}
          {text("openingHours", "Horário de funcionamento", { placeholder: "Seg a sex, 6h às 22h" })}
        </div>
        {area("description", "Descrição", "Conte um pouco sobre a academia")}
      </section>

      <section className={section} data-tour="config-contact">
        <SectionTitle icon={Phone}>Contato</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          {text("phone", "Telefone", { placeholder: "(00) 0000-0000" })}
          {text("whatsapp", "WhatsApp", { placeholder: "(00) 00000-0000" })}
          {text("emergencyPhone", "Telefone de emergência", { placeholder: "(00) 00000-0000" })}
        </div>
      </section>

      <section className={section} data-tour="config-address">
        <SectionTitle icon={MapPin}>Endereço</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-6">
          <div className="sm:col-span-2"><CepField id="config-zipCode" value={values.zipCode} state={values.state} city={values.city} onChange={(zipCode) => setValues((current) => ({ ...current, zipCode }))} onFound={fillAddress} disabled={isSaving || !canSave} /></div>
          <div className="sm:col-span-3">{text("address", "Rua", { placeholder: "Nome da rua" })}</div>
          <div className="sm:col-span-1">{text("number", "Número", { placeholder: "123" })}</div>
          <div className="sm:col-span-2">{text("complement", "Complemento", { placeholder: "Sala, bloco..." })}</div>
          <div className="sm:col-span-2">{text("neighborhood", "Bairro", { placeholder: "Bairro" })}</div>
          <div className="sm:col-span-1">{text("city", "Cidade", { placeholder: "Cidade" })}</div>
          <div className="sm:col-span-1">{text("state", "UF", { placeholder: "UF" })}</div>
        </div>
      </section>

      <section className={section} data-tour="config-online">
        <SectionTitle icon={Globe}>Presença online</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("website", "Site", { placeholder: "https://www.academia.com" })}
          {text("instagram", "Instagram", { placeholder: "@academia" })}
          {text("facebook", "Facebook", { placeholder: "facebook.com/academia" })}
          {text("youtube", "YouTube", { placeholder: "youtube.com/@academia" })}
          <ColorField id="config-primaryColor" label="Cor principal" value={values.primaryColor} onChange={(primaryColor) => setValues((current) => ({ ...current, primaryColor }))} error={errors.primaryColor} disabled={isSaving || !canSave} />
        </div>
      </section>

      <section className={section}>
        <SectionTitle icon={StickyNote}>Observações internas</SectionTitle>
        {area("notes", "Observações", "Anotações internas")}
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
