"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { TextAreaField, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { ItemActions } from "@/features/landing/components/ItemActions";
import { LandingPhotoButton } from "@/features/landing/components/LandingPhotoButton";
import type { LandingSettings, SectionId } from "@/features/landing/types/landingTypes";
import { previewPhotoUrl } from "@/features/landing/utils/landingPreview";
import { MAX_HIGHLIGHTS, MAX_PHOTOS, MAX_STATS, moveItem } from "@/features/landing/utils/landingSettings";

export type ChangeSettings = (update: (current: LandingSettings) => Partial<LandingSettings>) => void;

interface LandingSectionContentProps {
  id: SectionId;
  settings: LandingSettings;
  description: string | null;
  disabled: boolean;
  onChange: ChangeSettings;
}

const replaceAt = <T,>(items: T[], index: number, change: Partial<T>) => items.map((item, position) => (position === index ? { ...item, ...change } : item));
const removeAt = <T,>(items: T[], index: number) => items.filter((_, position) => position !== index);

export function LandingSectionContent({ id, settings, description, disabled, onChange }: LandingSectionContentProps) {
  const { stats, highlights, gallery } = settings;

  switch (id) {
    case "about":
      return (
        <TextAreaField
          id="landing-about"
          label="Texto"
          rows={6}
          maxLength={3000}
          placeholder={description ?? "Conte a história da academia."}
          value={settings.aboutText ?? ""}
          onChange={(aboutText) => onChange(() => ({ aboutText }))}
          disabled={disabled}
          hint="Se ficar vazio, aparece a descrição de Configurações."
        />
      );
    case "stats":
      return (
        <>
          {stats.map((stat, index) => (
            <div key={index} className="flex items-end gap-2">
              <TextField id={`landing-stat-value-${index}`} label="Número" className="w-28 shrink-0" maxLength={20} placeholder="10+" value={stat.value} onChange={(value) => onChange((current) => ({ stats: replaceAt(current.stats, index, { value }) }))} disabled={disabled} />
              <TextField id={`landing-stat-label-${index}`} label="Legenda" maxLength={60} placeholder="anos de mercado" value={stat.label} onChange={(label) => onChange((current) => ({ stats: replaceAt(current.stats, index, { label }) }))} disabled={disabled} />
              <ItemActions name={`número ${index + 1}`} index={index} count={stats.length} disabled={disabled} onMove={(step) => onChange((current) => ({ stats: moveItem(current.stats, index, step) }))} onRemove={() => onChange((current) => ({ stats: removeAt(current.stats, index) }))} />
            </div>
          ))}
          <Button type="button" variant="outline" className="self-start" disabled={disabled || stats.length >= MAX_STATS} onClick={() => onChange((current) => ({ stats: [...current.stats, { value: "", label: "" }] }))}>
            <Plus /> Adicionar número
          </Button>
        </>
      );
    case "highlights":
      return (
        <>
          {highlights.map((item, index) => (
            <div key={index} className="flex flex-col gap-3 border-t pt-3">
              <div className="flex items-end gap-2">
                <TextField id={`landing-highlight-title-${index}`} label="Título" maxLength={80} placeholder="Ex.: Professores em todos os horários" value={item.title} onChange={(title) => onChange((current) => ({ highlights: replaceAt(current.highlights, index, { title }) }))} disabled={disabled} />
                <ItemActions name={`diferencial ${index + 1}`} index={index} count={highlights.length} disabled={disabled} onMove={(step) => onChange((current) => ({ highlights: moveItem(current.highlights, index, step) }))} onRemove={() => onChange((current) => ({ highlights: removeAt(current.highlights, index) }))} />
              </div>
              <TextAreaField id={`landing-highlight-text-${index}`} label="Texto" rows={2} maxLength={300} value={item.text ?? ""} onChange={(text) => onChange((current) => ({ highlights: replaceAt(current.highlights, index, { text }) }))} disabled={disabled} />
            </div>
          ))}
          <Button type="button" variant="outline" className="self-start" disabled={disabled || highlights.length >= MAX_HIGHLIGHTS} onClick={() => onChange((current) => ({ highlights: [...current.highlights, { title: "", text: null }] }))}>
            <Plus /> Adicionar diferencial
          </Button>
        </>
      );
    case "gallery":
      return (
        <>
          {gallery.map((photo, index) => (
            <div key={photo.name} className="flex items-end gap-3">
              <Image src={previewPhotoUrl(photo.name)} alt={`Foto ${index + 1}`} width={96} height={72} unoptimized className="h-16 w-20 shrink-0 rounded-sm object-cover" />
              <TextField id={`landing-photo-${photo.name}`} label="Legenda" maxLength={120} value={photo.caption ?? ""} onChange={(caption) => onChange((current) => ({ gallery: replaceAt(current.gallery, index, { caption }) }))} disabled={disabled} />
              <ItemActions name={`foto ${index + 1}`} index={index} count={gallery.length} disabled={disabled} onMove={(step) => onChange((current) => ({ gallery: moveItem(current.gallery, index, step) }))} onRemove={() => onChange((current) => ({ gallery: removeAt(current.gallery, index) }))} />
            </div>
          ))}
          <LandingPhotoButton label="Adicionar fotos" limit={MAX_PHOTOS - gallery.length} disabled={disabled} onUploaded={(name) => onChange((current) => ({ gallery: [...current.gallery, { name, caption: null }] }))} />
          <p className="text-xs text-muted-foreground">Até {MAX_PHOTOS} fotos. Fotos na horizontal ficam melhores.</p>
        </>
      );
    case "plans":
      return (
        <>
          <Field orientation="horizontal" className="w-fit">
            <Switch id="landing-prices" checked={settings.showPrices} onCheckedChange={(showPrices) => onChange(() => ({ showPrices }))} disabled={disabled} />
            <FieldLabel htmlFor="landing-prices">Mostrar os valores</FieldLabel>
          </Field>
          <p className="text-sm text-muted-foreground">
            Mostra os planos ativos do cadastro de{" "}
            <Link href="/app/tipos-plano" className="text-brand hover:underline">
              Planos
            </Link>
            .
          </p>
        </>
      );
    case "contact":
      return (
        <p className="text-sm text-muted-foreground">
          Endereço, horário, telefone e WhatsApp vêm de{" "}
          <Link href="/app/configuracoes" className="text-brand hover:underline">
            Configurações
          </Link>
          .
        </p>
      );
  }
}
