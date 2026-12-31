"use client";

import { Monitor, Moon, Palette, Sun, SunMoon, Type } from "lucide-react";

import { ColorField } from "@/components/ColorField";
import { FormBox } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import type { ChangeSettings } from "@/features/landing/components/LandingSectionContent";
import type { LandingFont, LandingSettings } from "@/features/landing/types/landingTypes";
import { LANDING_FONTS } from "@/features/landing/utils/landingFonts";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "system", label: "Visitante escolhe", icon: Monitor },
  { value: "light", label: "Sempre claro", icon: Sun },
  { value: "dark", label: "Sempre escuro", icon: Moon },
] as const;

interface LandingAppearanceProps {
  settings: LandingSettings;
  disabled: boolean;
  onChange: ChangeSettings;
}

export function LandingAppearance({ settings, disabled, onChange }: LandingAppearanceProps) {
  return (
    <>
      <FormBox title="Cor" icon={Palette}>
        <ColorField id="landing-color" label="Cor da página" value={settings.color ?? ""} onChange={(color) => onChange(() => ({ color }))} disabled={disabled} />
        <p className="text-xs text-muted-foreground">Se ficar vazia, usa a cor principal de Configurações.</p>
      </FormBox>

      <FormBox title="Tema" icon={SunMoon}>
        <div role="group" aria-label="Tema da página" className="flex flex-wrap gap-2">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <Button key={value} type="button" variant={settings.theme === value ? "default" : "outline"} aria-pressed={settings.theme === value} disabled={disabled} onClick={() => onChange(() => ({ theme: value }))}>
              <Icon /> {label}
            </Button>
          ))}
        </div>
      </FormBox>

      <FormBox title="Letra" icon={Type}>
        <div role="group" aria-label="Letra da página" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(LANDING_FONTS) as LandingFont[]).map((font) => (
            <button
              key={font}
              type="button"
              aria-pressed={settings.font === font}
              disabled={disabled}
              onClick={() => onChange(() => ({ font }))}
              style={{ fontFamily: LANDING_FONTS[font].family }}
              className={cn("flex cursor-pointer flex-col gap-1 rounded-sm border p-3 text-left outline-none transition-colors hover:border-brand focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", settings.font === font && "border-brand bg-brand/10")}
            >
              <span className="text-xl font-bold" aria-hidden="true">
                Aa
              </span>
              <span className="text-sm">{LANDING_FONTS[font].label}</span>
            </button>
          ))}
        </div>
      </FormBox>
    </>
  );
}
