"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ItemActions } from "@/features/landing/components/ItemActions";
import { LandingSectionContent, type ChangeSettings } from "@/features/landing/components/LandingSectionContent";
import type { LandingSection, PublicCompany, SectionId } from "@/features/landing/types/landingTypes";
import { hasContent, moveItem, SECTION_INFO } from "@/features/landing/utils/landingSettings";
import { cn } from "@/lib/utils";

interface LandingSectionsProps {
  company: PublicCompany;
  draft: PublicCompany;
  disabled: boolean;
  onChange: ChangeSettings;
}

export function LandingSections({ company, draft, disabled, onChange }: LandingSectionsProps) {
  const [openId, setOpenId] = useState<SectionId | null>(null);
  const { sections } = company.settings;

  const changeSection = (id: SectionId, change: Partial<LandingSection>) => onChange((current) => ({ sections: current.sections.map((section) => (section.id === id ? { ...section, ...change } : section)) }));

  return (
    <ol className="flex flex-col gap-2">
      {sections.map((section, index) => {
        const { name, title, empty } = SECTION_INFO[section.id];
        const isOpen = openId === section.id;
        const isEmpty = section.visible && !hasContent(draft, section.id);

        return (
          <li key={section.id} className="rounded-sm border">
            <div className="flex items-center gap-2 p-2">
              <Switch checked={section.visible} onCheckedChange={(visible) => changeSection(section.id, { visible })} disabled={disabled} aria-label={`Mostrar ${name}`} />
              <Button type="button" variant="ghost" className="min-w-0 flex-1 justify-between" aria-expanded={isOpen} aria-controls={`landing-section-${section.id}`} onClick={() => setOpenId(isOpen ? null : section.id)}>
                <span className={cn("truncate", !section.visible && "text-muted-foreground")}>{name}</span>
                <ChevronDown className={cn("transition-transform", isOpen && "rotate-180")} />
              </Button>
              <ItemActions name={name} index={index} count={sections.length} disabled={disabled} onMove={(step) => onChange((current) => ({ sections: moveItem(current.sections, index, step) }))} />
            </div>
            {isEmpty && <p className="px-4 pb-3 text-xs text-muted-foreground">{empty}</p>}
            {isOpen && (
              <div id={`landing-section-${section.id}`} className="flex flex-col gap-4 border-t p-4">
                <TextField id={`landing-title-${section.id}`} label="Título da seção" maxLength={80} placeholder={title} value={section.title ?? ""} onChange={(value) => changeSection(section.id, { title: value })} disabled={disabled} />
                <TextField id={`landing-subtitle-${section.id}`} label="Subtítulo" maxLength={200} value={section.subtitle ?? ""} onChange={(value) => changeSection(section.id, { subtitle: value })} disabled={disabled} />
                <LandingSectionContent id={section.id} settings={company.settings} description={company.description} disabled={disabled} onChange={onChange} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
