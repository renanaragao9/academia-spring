"use client";

import { ImageUp } from "lucide-react";
import { useState } from "react";

import { PhotoDialog } from "@/components/PhotoDialog";
import { FormBox } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { configurationService } from "@/features/configuration/services/configurationService";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import type { Company } from "@/lib/auth/authTypes";

export function CompanyPhotoCard({ company, canUpdate }: { company: Company; canUpdate: boolean }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <FormBox title="Imagem da academia" icon={ImageUp} tour="config-photo">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <UserAvatar name={company.name} imagePath={company.imagePath} className="size-24 ring-4 ring-brand/30 **:data-[slot=avatar-fallback]:text-3xl" />
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <p className="text-sm text-muted-foreground">Aparece no topo do sistema, ao lado do nome da academia.</p>
            {canUpdate && (
              <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
                <ImageUp /> {company.imagePath ? "Trocar imagem" : "Colocar imagem"}
              </Button>
            )}
          </div>
        </div>
      </FormBox>
      {isOpen && <PhotoDialog title="Imagem da academia" name={company.name} imagePath={company.imagePath} onUpload={configurationService.uploadPhoto} onRemove={configurationService.removePhoto} onClose={() => setIsOpen(false)} isLogo />}
    </>
  );
}
