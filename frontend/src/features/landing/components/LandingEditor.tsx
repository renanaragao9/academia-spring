"use client";

import { CircleCheck, CircleDashed, Copy, ExternalLink, Globe, ImageUp, Loader2, Save, Trash2, Type } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox } from "@/components/RecordFormPage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LandingAppearance } from "@/features/landing/components/LandingAppearance";
import { LandingPhotoButton } from "@/features/landing/components/LandingPhotoButton";
import { LandingPreviewFrame } from "@/features/landing/components/LandingPreviewFrame";
import type { ChangeSettings } from "@/features/landing/components/LandingSectionContent";
import { LandingSections } from "@/features/landing/components/LandingSections";
import { landingService } from "@/features/landing/services/landingService";
import type { Landing } from "@/features/landing/types/landingTypes";
import { previewPhotoUrl } from "@/features/landing/utils/landingPreview";
import { settingsError, tidySettings } from "@/features/landing/utils/landingSettings";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

const TABS = [
  { value: "opening", label: "Abertura" },
  { value: "sections", label: "Seções" },
  { value: "appearance", label: "Aparência" },
  { value: "publishing", label: "Publicação" },
];

interface LandingEditorProps {
  landing: Landing;
  url: string;
  checklist: { label: string; isDone: boolean }[];
  canUpdate: boolean;
}

export function LandingEditor({ landing, url, checklist, canUpdate }: LandingEditorProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(landing.company.settings);
  const [settings, setSettings] = useState(saved);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isLocked = isSaving || !canUpdate;
  const draft = useMemo<Landing>(() => ({ ...landing, company: { ...landing.company, settings: tidySettings(settings) } }), [landing, settings]);
  const hasChanges = JSON.stringify(draft.company.settings) !== JSON.stringify(saved);

  const change: ChangeSettings = (update) => setSettings((current) => ({ ...current, ...update(current) }));

  async function copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const next = draft.company.settings;
    const invalid = settingsError(next);
    setFormError(invalid);
    if (invalid) return;

    setIsSaving(true);
    try {
      const { company } = await landingService.update(next);
      setSaved(company.settings);
      setSettings(company.settings);
      toast.success(company.settings.published ? "Página salva e no ar." : "Página salva. Ela está fora do ar.");
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar a página. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
        <Tabs defaultValue="opening" className="gap-4">
          <TabsList className="w-full overflow-x-auto" data-tour="landing-tabs">
            {TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="opening" className="flex flex-col gap-4">
            <FormBox title="Texto de abertura" icon={Type}>
              <TextField id="landing-headline" label="Título" maxLength={120} placeholder="Ex.: Seu treino começa aqui" value={settings.headline ?? ""} onChange={(headline) => change(() => ({ headline }))} disabled={isLocked} hint="Se ficar vazio, aparece o nome da academia." />
              <TextAreaField id="landing-subtitle" label="Texto de apoio" maxLength={300} placeholder="Ex.: Musculação e treino acompanhado, no seu ritmo." value={settings.subtitle ?? ""} onChange={(subtitle) => change(() => ({ subtitle }))} disabled={isLocked} />
              <TextField id="landing-button" label="Texto do botão de contato" maxLength={40} placeholder="Falar no WhatsApp" value={settings.buttonLabel ?? ""} onChange={(buttonLabel) => change(() => ({ buttonLabel }))} disabled={isLocked} hint="O botão aparece quando há WhatsApp, telefone ou e-mail em Configurações." />
            </FormBox>
            <FormBox title="Foto de abertura" icon={ImageUp}>
              {settings.heroPhoto && <Image src={previewPhotoUrl(settings.heroPhoto)} alt="Foto de abertura" width={320} height={400} unoptimized className="aspect-4/5 w-40 rounded-sm object-cover" />}
              <div className="flex flex-wrap gap-2">
                <LandingPhotoButton label={settings.heroPhoto ? "Trocar foto" : "Enviar foto"} limit={1} disabled={isLocked} onUploaded={(heroPhoto) => change(() => ({ heroPhoto }))} />
                {settings.heroPhoto && (
                  <Button type="button" variant="ghost" className="text-destructive" disabled={isLocked} onClick={() => change(() => ({ heroPhoto: null }))}>
                    <Trash2 /> Remover
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Foto em pé fica melhor. Sem foto, aparece a imagem da academia.</p>
            </FormBox>
          </TabsContent>

          <TabsContent value="sections" className="flex flex-col gap-3">
            <p className="text-muted-foreground">Ligue, desligue e mude a ordem. Clique no nome para editar.</p>
            <LandingSections company={{ ...landing.company, settings }} draft={draft.company} disabled={isLocked} onChange={change} />
          </TabsContent>

          <TabsContent value="appearance" className="flex flex-col gap-4">
            <LandingAppearance settings={settings} disabled={isLocked} onChange={change} />
          </TabsContent>

          <TabsContent value="publishing" className="flex flex-col gap-4">
            <FormBox title="Publicação" icon={Globe}>
              <span className="min-w-0 font-medium break-all">{url}</span>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={copyLink}>
                  <Copy /> Copiar link
                </Button>
                {saved.published && (
                  <Button asChild variant="outline">
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink /> Ver página
                    </a>
                  </Button>
                )}
              </div>
              <Field orientation="horizontal" className="w-fit">
                <Switch id="landing-published" checked={settings.published} onCheckedChange={(published) => change(() => ({ published }))} disabled={isLocked} />
                <FieldLabel htmlFor="landing-published">Deixar a página no ar</FieldLabel>
              </Field>
            </FormBox>

            <FormBox title="Dados que a página usa" icon={CircleCheck}>
              <p className="text-sm text-muted-foreground">
                Vêm de{" "}
                <Link href="/app/configuracoes" className="text-brand hover:underline">
                  Configurações
                </Link>
                . O que estiver vazio não aparece na página.
              </p>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {checklist.map(({ label, isDone }) => (
                  <li key={label} className="flex items-center gap-2 text-sm">
                    {isDone ? <CircleCheck className="size-4 shrink-0 text-brand" aria-hidden="true" /> : <CircleDashed className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
                    {label}
                    <span className="text-muted-foreground">{isDone ? "preenchido" : "falta"}</span>
                  </li>
                ))}
              </ul>
            </FormBox>
          </TabsContent>
        </Tabs>

        {formError && <FormErrorAlert message={formError} />}
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 border-t bg-background/95 py-3 backdrop-blur" data-tour="landing-save">
          <Badge variant={saved.published ? "default" : "secondary"}>{saved.published ? "No ar" : "Fora do ar"}</Badge>
          <span role="status" className="text-sm text-muted-foreground">
            {hasChanges ? "Há alterações não salvas" : "Tudo salvo"}
          </span>
          {canUpdate && (
            <Button type="submit" className="ml-auto" disabled={isSaving || !hasChanges}>
              {isSaving ? <Loader2 className="animate-spin" /> : <Save />} Salvar
            </Button>
          )}
        </div>
      </form>

      <div className="min-w-0 xl:sticky xl:top-20" data-tour="landing-preview">
        <LandingPreviewFrame landing={draft} />
      </div>
    </div>
  );
}
